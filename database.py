import sqlite3
from datetime import datetime
from typing import Optional, List, Dict, Any
DATABASE_PATH = "gravityshield.db"

def init_database():
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            student_id TEXT PRIMARY KEY,
            name TEXT,
            email TEXT,
            attendance REAL,
            internal_marks REAL,
            assignment_delay_days INTEGER,
            fee_delay_days INTEGER,
            engagement_score REAL,
            risk_level INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id TEXT,
            academic_risk_score REAL,
            sentiment_score REAL,
            final_risk_score REAL,
            risk_category TEXT,
            feedback_text TEXT,
            intervention_plan TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students (student_id)
        )
    """)
    
    conn.commit()
    conn.close()

def clear_students() -> bool:
    """Clear all student records from database"""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM students")
    cursor.execute("DELETE FROM predictions")
    
    conn.commit()
    conn.close()
    return True

def save_student(student_data: Dict[str, Any]) -> bool:
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT OR REPLACE INTO students 
        (student_id, name, email, attendance, internal_marks, assignment_delay_days, 
         fee_delay_days, engagement_score, risk_level, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        student_data.get('student_id'),
        student_data.get('name', ''),
        student_data.get('email', ''),
        student_data.get('attendance'),
        student_data.get('internal_marks'),
        student_data.get('assignment_delay_days'),
        student_data.get('fee_delay_days'),
        student_data.get('engagement_score'),
        student_data.get('risk_level', 0),
        datetime.now()
    ))
    
    conn.commit()
    conn.close()
    return True

def save_prediction(prediction_data: Dict[str, Any]) -> int:
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO predictions 
        (student_id, academic_risk_score, sentiment_score, final_risk_score, 
         risk_category, feedback_text, intervention_plan, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        prediction_data.get('student_id'),
        prediction_data.get('academic_risk_score'),
        prediction_data.get('sentiment_score'),
        prediction_data.get('final_risk_score'),
        prediction_data.get('risk_category'),
        prediction_data.get('feedback_text'),
        prediction_data.get('intervention_plan'),
        datetime.now()
    ))
    
    prediction_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return prediction_id or 0

def get_students() -> List[Dict[str, Any]]:
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM students ORDER BY created_at DESC")
    rows = cursor.fetchall()
    
    students = [dict(row) for row in rows]
    conn.close()
    return students

def get_student_by_id(student_id: str) -> Optional[Dict[str, Any]]:
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM students WHERE student_id = ?", (student_id,))
    row = cursor.fetchone()
    
    student = dict(row) if row else None
    conn.close()
    return student

def get_predictions_by_student(student_id: str) -> List[Dict[str, Any]]:
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT * FROM predictions WHERE student_id = ? ORDER BY created_at DESC",
        (student_id,)
    )
    rows = cursor.fetchall()
    
    predictions = [dict(row) for row in rows]
    conn.close()
    return predictions

def get_all_predictions() -> List[Dict[str, Any]]:
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM predictions ORDER BY created_at DESC")
    rows = cursor.fetchall()
    
    predictions = [dict(row) for row in rows]
    conn.close()
    return predictions

def delete_student(student_id: str):
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM predictions WHERE student_id = ?", (student_id,))
    cursor.execute("DELETE FROM students WHERE student_id = ?", (student_id,))
    
    conn.commit()
    conn.close()
