from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uvicorn
from contextlib import asynccontextmanager
import json
import io
import pandas as pd

from risk_engine import process_risk_assessment, load_trained_model
from database import (
    init_database, save_student, save_prediction,
    get_students, get_student_by_id, get_all_predictions, 
    delete_student, get_predictions_by_student, clear_students
)
from model import train_model
from bulk_analysis import (
    validate_dataset_columns, clean_dataset, analyze_student_batch,
    generate_institutional_summary, save_bulk_results, create_download_dataset
)

class StudentData(BaseModel):
    student_id: Optional[str] = None
    name: Optional[str] = ""
    email: Optional[str] = ""
    attendance: float = Field(..., ge=0, le=100)
    internal_marks: float = Field(..., ge=0, le=100)
    assignment_delay_days: int = Field(..., ge=0)
    fee_delay_days: int = Field(..., ge=0)
    engagement_score: float = Field(..., ge=0, le=100)
    feedback_text: str = ""

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup logic
    print("Starting GravityShield API...")
    try:
        init_database()
        print("Database initialized!")
    except Exception as e:
        print(f"Database initialization error: {e}")
    
    try:
        load_trained_model()
        print("ML Model loaded successfully!")
    except Exception as e:
        print(f"Warning: Model loading failed: {e}")
        try:
            train_model()
            print("Model trained successfully!")
        except Exception as train_error:
            print(f"Critical: Failed to train model: {train_error}")
    
    yield
    # Shutdown logic (if any)
    print("Shutting down GravityShield API...")

app = FastAPI(
    title="GravityShield API",
    description="AI Early Risk Intelligence Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "name": "GravityShield API",
        "version": "1.0.0",
        "tagline": "Predicting risks before they become crises"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/predict-risk")
async def predict_risk(data: StudentData):
    try:
        # Use model_dump() for Pydantic v2
        student_dict = data.model_dump()
        
        # Core risk assessment logic
        result = process_risk_assessment(student_dict)
        
        # Ensure student_id exists
        final_student_id = data.student_id or f"STU-{abs(hash(data.email or str(data.attendance))) % 10000:04d}"
        
        # Save Student Record
        student_record = {
            "student_id": final_student_id,
            "name": data.name or "Anonymous",
            "email": data.email or "N/A",
            "attendance": data.attendance,
            "internal_marks": data.internal_marks,
            "assignment_delay_days": data.assignment_delay_days,
            "fee_delay_days": data.fee_delay_days,
            "engagement_score": data.engagement_score,
            "risk_level": result["risk_level"]
        }
        save_student(student_record)
        
        # Save Prediction Record
        prediction_record = {
            "student_id": final_student_id,
            "academic_risk_score": result["academic_risk_score"],
            "sentiment_score": result["sentiment_score"],
            "final_risk_score": result["final_risk_score"],
            "risk_category": result["risk_category"],
            "feedback_text": data.feedback_text,
            "intervention_plan": json.dumps(result["intervention_plan"]), # Store as JSON string
            "created_at": None # Database fills this
        }
        save_prediction(prediction_record)
        
        # Update result with final student_id for frontend
        result["student_id"] = final_student_id
        
        return result
        
    except Exception as e:
        import traceback
        print(f"Prediction Error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/train-model")
async def train():
    try:
        train_model()
        return {"message": "Model trained and cached successfully!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/students", response_model=List[dict])
async def get_all_students():
    try:
        return get_students()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/student/{student_id}")
async def get_student(student_id: str):
    student = get_student_by_id(student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    predictions = get_predictions_by_student(student_id)
    # Deserialize intervention plans if they are strings
    for pred in predictions:
        if isinstance(pred.get('intervention_plan'), str):
            try:
                pred['intervention_plan'] = json.loads(pred['intervention_plan'])
            except:
                pass
                
    return {"student": student, "predictions": predictions}

@app.delete("/student/{student_id}")
async def remove_student(student_id: str):
    try:
        delete_student(student_id)
        return {"message": f"Student {student_id} and their records deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/predictions")
async def get_predictions():
    try:
        preds = get_all_predictions()
        for p in preds:
            if isinstance(p.get('intervention_plan'), str):
                try:
                    p['intervention_plan'] = json.loads(p['intervention_plan'])
                except:
                    pass
        return preds
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    """
    Upload and analyze institutional dataset
    Accepts CSV files up to 5,000 rows
    """
    try:
        # Validate file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are allowed")
        
        # Check file size (limit to ~50MB for 5000 rows)
        file_content = await file.read()
        if len(file_content) > 50 * 1024 * 1024:  # 50MB limit
            raise HTTPException(status_code=400, detail="File too large. Maximum size is 50MB")
        
        # Read CSV
        try:
            df = pd.read_csv(io.StringIO(file_content.decode('utf-8')))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid CSV format: {str(e)}")
        
        # Check row limit
        if len(df) > 5000:
            raise HTTPException(status_code=400, detail="Dataset too large. Maximum 5000 rows allowed")
        
        if len(df) == 0:
            raise HTTPException(status_code=400, detail="Dataset is empty")
        
        # Validate required columns
        is_valid, missing_columns = validate_dataset_columns(df)
        if not is_valid:
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns: {', '.join(missing_columns)}"
            )
        
        # Clean dataset
        cleaned_df = clean_dataset(df)
        
        # Clear existing student records before uploading new dataset
        clear_students()
        print(f"Cleared existing student records")
        
        # Analyze students
        print(f"Processing {len(cleaned_df)} students...")
        analysis_results = analyze_student_batch(cleaned_df, batch_size=25)  # Smaller batches for performance
        
        # Generate institutional summary
        summary = generate_institutional_summary(analysis_results)
        
        # Save results to database
        saved_count = save_bulk_results(analysis_results)
        
        return {
            "message": "Dataset analyzed successfully",
            "summary": summary,
            "processed_students": len(analysis_results),
            "saved_to_database": saved_count,
            "analysis_timestamp": pd.Timestamp.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        print(f"Dataset upload error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Error processing dataset: {str(e)}")

@app.get("/institutional-analytics")
async def get_institutional_analytics():
    """
    Get institutional-level analytics from database
    """
    try:
        students = get_students()
        predictions = get_all_predictions()
        
        if not students:
            return {
                "total_students": 0,
                "high_risk_count": 0,
                "medium_risk_count": 0,
                "low_risk_count": 0,
                "high_risk_percentage": 0,
                "institutional_average_risk": 0,
                "top_risk_factor": "No data",
                "risk_distribution": {"high": 0, "medium": 0, "low": 0}
            }
        
        # Calculate analytics
        total_students = len(students)
        high_risk_count = sum(1 for s in students if s.get('risk_level') == 2)
        medium_risk_count = sum(1 for s in students if s.get('risk_level') == 1)
        low_risk_count = sum(1 for s in students if s.get('risk_level') == 0)
        
        high_risk_percentage = (high_risk_count / total_students) * 100 if total_students > 0 else 0
        
        # Calculate average risk score
        avg_risk = 0
        if predictions:
            avg_risk = sum(p.get('final_risk_score', 0) for p in predictions) / len(predictions)
        
        # Find top risk factors
        risk_factors = {}
        for student in students:
            if student.get('risk_level') == 2:  # High risk students
                if student.get('attendance', 0) < 75:
                    risk_factors['Low Attendance'] = risk_factors.get('Low Attendance', 0) + 1
                if student.get('internal_marks', 0) < 65:
                    risk_factors['Poor Academic Performance'] = risk_factors.get('Poor Academic Performance', 0) + 1
                if student.get('assignment_delay_days', 0) > 10:
                    risk_factors['Assignment Delays'] = risk_factors.get('Assignment Delays', 0) + 1
                if student.get('fee_delay_days', 0) > 5:
                    risk_factors['Fee Payment Issues'] = risk_factors.get('Fee Payment Issues', 0) + 1
                if student.get('engagement_score', 0) < 60:
                    risk_factors['Low Engagement'] = risk_factors.get('Low Engagement', 0) + 1
        
        top_risk_factor = max(risk_factors.items(), key=lambda x: x[1])[0] if risk_factors else 'No significant factors'
        
        return {
            "total_students": total_students,
            "high_risk_count": high_risk_count,
            "medium_risk_count": medium_risk_count,
            "low_risk_count": low_risk_count,
            "high_risk_percentage": round(high_risk_percentage, 2),
            "institutional_average_risk": round(avg_risk, 2),
            "top_risk_factor": top_risk_factor,
            "risk_distribution": {
                "high": high_risk_count,
                "medium": medium_risk_count,
                "low": low_risk_count
            }
        }
        
    except Exception as e:
        import traceback
        print(f"Analytics error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Error generating analytics: {str(e)}")

@app.get("/high-risk-students")
async def get_high_risk_students(limit: int = 50):
    """
    Get list of high-risk students with their details
    """
    try:
        students = get_students()
        predictions = get_all_predictions()
        
        # Filter high-risk students
        high_risk_students = []
        for student in students:
            if student.get('risk_level') == 2:
                # Find corresponding prediction
                student_prediction = None
                for pred in predictions:
                    if pred.get('student_id') == student.get('student_id'):
                        student_prediction = pred
                        break
                
                high_risk_students.append({
                    "student_id": student.get('student_id'),
                    "name": student.get('name'),
                    "email": student.get('email'),
                    "attendance": student.get('attendance'),
                    "internal_marks": student.get('internal_marks'),
                    "final_risk_score": student_prediction.get('final_risk_score') if student_prediction else 0,
                    "risk_category": student_prediction.get('risk_category') if student_prediction else 'High Risk',
                    "weak_areas": [],  # Would need to recalculate or store
                    "intervention_priority": "Immediate Action Required"
                })
        
        # Sort by risk score (highest first) and limit
        high_risk_students.sort(key=lambda x: x['final_risk_score'], reverse=True)
        
        return high_risk_students[:limit]
        
    except Exception as e:
        import traceback
        print(f"High risk students error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Error retrieving high-risk students: {str(e)}")

@app.get("/download-analyzed-dataset")
async def download_analyzed_dataset():
    """
    Download analyzed dataset with all analysis columns
    """
    try:
        students = get_students()
        predictions = get_all_predictions()
        
        if not students:
            raise HTTPException(status_code=404, detail="No data available for download")
        
        # Create download dataset
        download_data = []
        for student in students:
            # Find corresponding prediction
            student_prediction = None
            for pred in predictions:
                if pred.get('student_id') == student.get('student_id'):
                    student_prediction = pred
                    break
            
            download_row = {
                'student_id': student.get('student_id'),
                'name': student.get('name'),
                'email': student.get('email'),
                'attendance': student.get('attendance'),
                'internal_marks': student.get('internal_marks'),
                'assignment_delay_days': student.get('assignment_delay_days'),
                'fee_delay_days': student.get('fee_delay_days'),
                'engagement_score': student.get('engagement_score'),
                'feedback_text': student_prediction.get('feedback_text', '') if student_prediction else '',
                'academic_risk_score': student_prediction.get('academic_risk_score', 0) if student_prediction else 0,
                'sentiment_score': student_prediction.get('sentiment_score', 0) if student_prediction else 0,
                'final_risk_score': student_prediction.get('final_risk_score', 0) if student_prediction else 0,
                'risk_category': student_prediction.get('risk_category', '') if student_prediction else '',
                'risk_level': student.get('risk_level', 0)
            }
            download_data.append(download_row)
        
        # Create DataFrame and convert to CSV
        df = pd.DataFrame(download_data)
        csv_buffer = io.StringIO()
        df.to_csv(csv_buffer, index=False)
        
        # Create streaming response
        response = StreamingResponse(
            io.BytesIO(csv_buffer.getvalue().encode('utf-8')),
            media_type='text/csv',
            headers={'Content-Disposition': 'attachment; filename="gravityshield_analyzed_dataset.csv"'}
        )
        
        return response
        
    except Exception as e:
        import traceback
        print(f"Download error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Error generating download: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
