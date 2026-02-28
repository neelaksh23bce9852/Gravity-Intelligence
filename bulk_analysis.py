import pandas as pd
import numpy as np
from typing import Dict, List, Any, Tuple
import json
from datetime import datetime
from model import predict_risk
from sentiment import analyze_sentiment
from risk_engine import calculate_weighted_risk, get_risk_category, analyze_weak_areas, generate_intervention
from database import save_student, save_prediction

def validate_dataset_columns(df: pd.DataFrame) -> Tuple[bool, List[str]]:
    """Validate that required columns exist in the dataset"""
    required_columns = [
        'student_id',
        'attendance', 
        'internal_marks',
        'assignment_delay_days',
        'fee_delay_days',
        'engagement_score',
        'feedback_text'
    ]
    
    missing_columns = [col for col in required_columns if col not in df.columns]
    
    if missing_columns:
        return False, missing_columns
    
    return True, []

def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and validate dataset"""
    # Make a copy to avoid modifying original
    cleaned_df = df.copy()
    
    # Handle missing values
    cleaned_df['student_id'] = cleaned_df['student_id'].fillna('UNKNOWN')
    cleaned_df['feedback_text'] = cleaned_df['feedback_text'].fillna('')
    
    # Convert numeric columns, handle errors
    numeric_columns = ['attendance', 'internal_marks', 'engagement_score']
    for col in numeric_columns:
        cleaned_df[col] = pd.to_numeric(cleaned_df[col], errors='coerce').fillna(0)
    
    # Convert integer columns
    int_columns = ['assignment_delay_days', 'fee_delay_days']
    for col in int_columns:
        cleaned_df[col] = pd.to_numeric(cleaned_df[col], errors='coerce').fillna(0).astype(int)
    
    # Validate ranges
    cleaned_df['attendance'] = cleaned_df['attendance'].clip(0, 100)
    cleaned_df['internal_marks'] = cleaned_df['internal_marks'].clip(0, 100)
    cleaned_df['engagement_score'] = cleaned_df['engagement_score'].clip(0, 100)
    cleaned_df['assignment_delay_days'] = cleaned_df['assignment_delay_days'].clip(lower=0)
    cleaned_df['fee_delay_days'] = cleaned_df['fee_delay_days'].clip(lower=0)
    
    return cleaned_df

def analyze_student_batch(df: pd.DataFrame, batch_size: int = 50) -> List[Dict[str, Any]]:
    """Analyze students in batches for better performance"""
    results = []
    
    print(f"Starting analysis of {len(df)} students in batches of {batch_size}...")
    
    for batch_start in range(0, len(df), batch_size):
        batch_end = min(batch_start + batch_size, len(df))
        batch_df = df.iloc[batch_start:batch_end]
        
        print(f"Processing batch {batch_start//batch_size + 1}/{(len(df)-1)//batch_size + 1} ({len(batch_df)} students)...")
        
        for index, row in batch_df.iterrows():
            try:
                # Extract student data
                student_data = {
                    'student_id': str(row['student_id']),
                    'name': str(row.get('name', '')),
                    'email': str(row.get('email', '')),
                    'attendance': float(row['attendance']),
                    'internal_marks': float(row['internal_marks']),
                    'assignment_delay_days': int(row['assignment_delay_days']),
                    'fee_delay_days': int(row['fee_delay_days']),
                    'engagement_score': float(row['engagement_score']),
                    'feedback_text': str(row['feedback_text'])
                }
                
                # Run academic risk prediction
                academic_result = predict_risk(
                    attendance=student_data['attendance'],
                    internal_marks=student_data['internal_marks'],
                    assignment_delay_days=student_data['assignment_delay_days'],
                    fee_delay_days=student_data['fee_delay_days'],
                    engagement_score=student_data['engagement_score']
                )
                
                # Run sentiment analysis
                sentiment_result = analyze_sentiment(student_data['feedback_text'])
                
                # Calculate final risk score
                final_risk_score = calculate_weighted_risk(
                    academic_result['academic_risk_score'],
                    sentiment_result['risk_score']
                )
                
                # Get risk category
                risk_category = get_risk_category(final_risk_score)
                
                # Analyze weak areas
                weak_areas = analyze_weak_areas(
                    student_data['attendance'],
                    student_data['internal_marks'],
                    student_data['assignment_delay_days'],
                    student_data['fee_delay_days'],
                    student_data['engagement_score']
                )
                
                # Generate intervention plan
                intervention_plan = generate_intervention(
                    academic_result['risk_level'],
                    weak_areas
                )
                
                # Create result record
                result = {
                    'student_id': student_data['student_id'],
                    'name': student_data['name'],
                    'email': student_data['email'],
                    'attendance': student_data['attendance'],
                    'internal_marks': student_data['internal_marks'],
                    'assignment_delay_days': student_data['assignment_delay_days'],
                    'fee_delay_days': student_data['fee_delay_days'],
                    'engagement_score': student_data['engagement_score'],
                    'feedback_text': student_data['feedback_text'],
                    'academic_risk_score': academic_result['academic_risk_score'],
                    'sentiment_score': sentiment_result['risk_score'],
                    'sentiment_details': {
                        'polarity': sentiment_result['polarity'],
                        'emotion_label': sentiment_result['emotion_label']
                    },
                    'final_risk_score': final_risk_score,
                    'risk_category': risk_category,
                    'risk_level': academic_result['risk_level'],
                    'weak_areas': weak_areas,
                    'intervention_plan': intervention_plan,
                    'prediction_probabilities': academic_result['probabilities']
                }
                
                results.append(result)
                
            except Exception as e:
                print(f"Error processing student {row.get('student_id', 'UNKNOWN')}: {e}")
                # Add a default result for failed processing
                results.append({
                    'student_id': str(row.get('student_id', 'UNKNOWN')),
                    'name': str(row.get('name', '')),
                    'email': str(row.get('email', '')),
                    'attendance': float(row.get('attendance', 0)),
                    'internal_marks': float(row.get('internal_marks', 0)),
                    'assignment_delay_days': int(row.get('assignment_delay_days', 0)),
                    'fee_delay_days': int(row.get('fee_delay_days', 0)),
                    'engagement_score': float(row.get('engagement_score', 0)),
                    'feedback_text': str(row.get('feedback_text', '')),
                    'academic_risk_score': 50,
                    'sentiment_score': 50,
                    'sentiment_details': {'polarity': 0.0, 'emotion_label': 'Neutral'},
                    'final_risk_score': 50,
                    'risk_category': 'Medium Risk',
                    'risk_level': 1,
                    'weak_areas': [],
                    'intervention_plan': {},
                    'prediction_probabilities': {'low': 0.33, 'medium': 0.34, 'high': 0.33},
                    'error': str(e)
                })
    
    print(f"Analysis complete. Processed {len(results)} students.")
    return results

def generate_institutional_summary(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generate institutional-level analytics"""
    if not results:
        return {
            'total_students': 0,
            'high_risk_count': 0,
            'medium_risk_count': 0,
            'low_risk_count': 0,
            'high_risk_percentage': 0,
            'institutional_average_risk': 0,
            'top_risk_factor': 'No data',
            'risk_distribution': {'high': 0, 'medium': 0, 'low': 0}
        }
    
    total_students = len(results)
    high_risk_count = sum(1 for r in results if r['risk_level'] == 2)
    medium_risk_count = sum(1 for r in results if r['risk_level'] == 1)
    low_risk_count = sum(1 for r in results if r['risk_level'] == 0)
    
    high_risk_percentage = (high_risk_count / total_students) * 100 if total_students > 0 else 0
    institutional_average_risk = sum(r['final_risk_score'] for r in results) / total_students if total_students > 0 else 0
    
    # Find top risk factor
    risk_factors = {}
    for result in results:
        for weak_area in result.get('weak_areas', []):
            risk_factors[weak_area] = risk_factors.get(weak_area, 0) + 1
    
    top_risk_factor = max(risk_factors.items(), key=lambda x: x[1])[0] if risk_factors else 'No significant factors'
    
    return {
        'total_students': total_students,
        'high_risk_count': high_risk_count,
        'medium_risk_count': medium_risk_count,
        'low_risk_count': low_risk_count,
        'high_risk_percentage': round(high_risk_percentage, 2),
        'institutional_average_risk': round(institutional_average_risk, 2),
        'top_risk_factor': top_risk_factor,
        'risk_distribution': {
            'high': high_risk_count,
            'medium': medium_risk_count,
            'low': low_risk_count
        }
    }

def save_bulk_results(results: List[Dict[str, Any]]) -> int:
    """Save bulk analysis results to database"""
    saved_count = 0
    
    for result in results:
        try:
            # Save student record
            student_record = {
                'student_id': result['student_id'],
                'name': result['name'],
                'email': result['email'],
                'attendance': result['attendance'],
                'internal_marks': result['internal_marks'],
                'assignment_delay_days': result['assignment_delay_days'],
                'fee_delay_days': result['fee_delay_days'],
                'engagement_score': result['engagement_score'],
                'risk_level': result['risk_level']
            }
            save_student(student_record)
            
            # Save prediction record
            prediction_record = {
                'student_id': result['student_id'],
                'academic_risk_score': result['academic_risk_score'],
                'sentiment_score': result['sentiment_score'],
                'final_risk_score': result['final_risk_score'],
                'risk_category': result['risk_category'],
                'feedback_text': result['feedback_text'],
                'intervention_plan': json.dumps(result['intervention_plan'])
            }
            save_prediction(prediction_record)
            
            saved_count += 1
            
        except Exception as e:
            print(f"Error saving results for student {result['student_id']}: {e}")
    
    return saved_count

def create_download_dataset(results: List[Dict[str, Any]]) -> pd.DataFrame:
    """Create downloadable dataset with analysis results"""
    download_data = []
    
    for result in results:
        download_row = {
            'student_id': result['student_id'],
            'name': result['name'],
            'email': result['email'],
            'attendance': result['attendance'],
            'internal_marks': result['internal_marks'],
            'assignment_delay_days': result['assignment_delay_days'],
            'fee_delay_days': result['fee_delay_days'],
            'engagement_score': result['engagement_score'],
            'feedback_text': result['feedback_text'],
            'academic_risk_score': result['academic_risk_score'],
            'sentiment_score': result['sentiment_score'],
            'final_risk_score': result['final_risk_score'],
            'risk_category': result['risk_category'],
            'risk_level': result['risk_level'],
            'weak_areas': ', '.join(result.get('weak_areas', [])),
            'sentiment_polarity': result['sentiment_details']['polarity'],
            'sentiment_emotion': result['sentiment_details']['emotion_label'],
            'intervention_priority': result['intervention_plan'].get('priority_level', ''),
            'top_intervention_actions': ', '.join(result['intervention_plan'].get('general_actions', [])[:3])
        }
        download_data.append(download_row)
    
    return pd.DataFrame(download_data)
