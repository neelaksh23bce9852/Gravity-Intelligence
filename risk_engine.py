from model import predict_risk as predict_academic_risk, load_trained_model
from sentiment import analyze_sentiment
from typing import Dict, Any, List

def calculate_weighted_risk(academic_score: float, sentiment_score: float) -> float:
    academic_weight = 0.6
    sentiment_weight = 0.4
    
    weighted_risk = (academic_score * academic_weight) + (sentiment_score * sentiment_weight)
    return round(weighted_risk, 2)

def get_risk_category(final_score: float) -> str:
    if final_score >= 66:
        return "High Risk"
    elif final_score >= 33:
        return "Medium Risk"
    else:
        return "Low Risk"

def analyze_weak_areas(attendance: float, internal_marks: float, 
                       assignment_delay_days: int, fee_delay_days: int,
                       engagement_score: float) -> List[str]:
    weak_areas = []
    
    if attendance < 75:
        weak_areas.append("Low Attendance")
    if internal_marks < 65:
        weak_areas.append("Poor Academic Performance")
    if assignment_delay_days > 10:
        weak_areas.append("Assignment Delays")
    if fee_delay_days > 5:
        weak_areas.append("Fee Payment Issues")
    if engagement_score < 60:
        weak_areas.append("Low Engagement")
    
    return weak_areas

def generate_intervention(risk_level: int, weak_areas: List[str]) -> Dict[str, Any]:
    interventions = {
        "high": {
            "priority": "Immediate Action Required",
            "actions": [
                "Schedule one-on-one meeting with student within 24 hours",
                "Assign dedicated mentor for weekly check-ins",
                "Contact parents/guardians to discuss concerns",
                "Create personalized academic recovery plan",
                "Consider counseling referral for emotional support"
            ],
            "resources": [
                "Tutoring sessions (2x per week)",
                "Study group assignment",
                "Office hours with instructors"
            ]
        },
        "medium": {
            "priority": "Monitor Closely",
            "actions": [
                "Weekly progress check-in with academic advisor",
                "Recommend joining study groups",
                "Provide additional learning resources",
                "Set up peer mentorship program"
            ],
            "resources": [
                "Online learning materials",
                "Extra credit opportunities",
                "Workshop attendance"
            ]
        },
        "low": {
            "priority": "Maintain Engagement",
            "actions": [
                "Encourage leadership in group projects",
                "Recommend advanced coursework",
                "Invite to mentor other students",
                "Provide growth opportunities"
            ],
            "resources": [
                "Advanced learning platforms",
                "Research opportunities",
                "Extracurricular activities"
            ]
        }
    }
    
    specific_interventions = []
    for area in weak_areas:
        if area == "Low Attendance":
            specific_interventions.append({
                "issue": "Low Attendance",
                "action": "Implement attendance tracking system, offer flexible scheduling options"
            })
        elif area == "Poor Academic Performance":
            specific_interventions.append({
                "issue": "Poor Academic Performance",
                "action": "Arrange tutoring sessions, provide study materials"
            })
        elif area == "Assignment Delays":
            specific_interventions.append({
                "issue": "Assignment Delays",
                "action": "Set up deadline reminders, break assignments into smaller tasks"
            })
        elif area == "Fee Payment Issues":
            specific_interventions.append({
                "issue": "Fee Payment Issues",
                "action": "Discuss payment plan options, explore financial aid"
            })
        elif area == "Low Engagement":
            specific_interventions.append({
                "issue": "Low Engagement",
                "action": "Identify interests, connect with relevant clubs/activities"
            })
    
    risk_key = ["low", "medium", "high"][risk_level]
    base_intervention = interventions[risk_key]
    
    return {
        "priority_level": base_intervention["priority"],
        "general_actions": base_intervention["actions"],
        "recommended_resources": base_intervention["resources"],
        "specific_focus_areas": specific_interventions,
        "summary": f"Student requires {base_intervention['priority'].lower()}. " + 
                   f"Focus on: {', '.join(weak_areas) if weak_areas else 'general monitoring'}."
    }

def analyze_contributing_factors(attendance: float, internal_marks: float,
                                  assignment_delay_days: int, fee_delay_days: int,
                                  engagement_score: float, sentiment_risk: float) -> List[Dict[str, str]]:
    factors = []
    
    if attendance < 75:
        severity = "High" if attendance < 60 else "Medium"
        factors.append({
            "factor": "Low Attendance",
            "severity": severity,
            "contribution": f"Attendance at {attendance}% - below target threshold"
        })
    
    if internal_marks < 65:
        severity = "High" if internal_marks < 50 else "Medium"
        factors.append({
            "factor": "Academic Performance",
            "severity": severity,
            "contribution": f"Internal marks at {internal_marks}% - below expected level"
        })
    
    if assignment_delay_days > 10:
        severity = "High" if assignment_delay_days > 20 else "Medium"
        factors.append({
            "factor": "Assignment Delays",
            "severity": severity,
            "contribution": f"{assignment_delay_days} days delayed - impacting learning"
        })
    
    if fee_delay_days > 5:
        severity = "High" if fee_delay_days > 10 else "Medium"
        factors.append({
            "factor": "Fee Payment Issues",
            "severity": severity,
            "contribution": f"{fee_delay_days} days behind in fee payment"
        })
    
    if engagement_score < 60:
        severity = "High" if engagement_score < 40 else "Medium"
        factors.append({
            "factor": "Low Engagement",
            "severity": severity,
            "contribution": f"Engagement score at {engagement_score}% - needs improvement"
        })
    
    if sentiment_risk > 50:
        severity = "High" if sentiment_risk > 75 else "Medium"
        factors.append({
            "factor": "Emotional Well-being",
            "severity": severity,
            "contribution": f"Negative sentiment detected in feedback"
        })
    
    return factors

def process_risk_assessment(student_data: Dict[str, Any]) -> Dict[str, Any]:
    attendance = student_data.get("attendance", 0)
    internal_marks = student_data.get("internal_marks", 0)
    assignment_delay_days = student_data.get("assignment_delay_days", 0)
    fee_delay_days = student_data.get("fee_delay_days", 0)
    engagement_score = student_data.get("engagement_score", 0)
    feedback_text = student_data.get("feedback_text", "")
    
    academic_result = predict_academic_risk(
        attendance=attendance,
        internal_marks=internal_marks,
        assignment_delay_days=assignment_delay_days,
        fee_delay_days=fee_delay_days,
        engagement_score=engagement_score
    )
    
    sentiment_result = analyze_sentiment(feedback_text)
    
    final_risk_score = calculate_weighted_risk(
        academic_result["academic_risk_score"],
        sentiment_result["risk_score"]
    )
    
    risk_category = get_risk_category(final_risk_score)
    
    weak_areas = analyze_weak_areas(
        attendance, internal_marks, assignment_delay_days, 
        fee_delay_days, engagement_score
    )
    
    contributing_factors = analyze_contributing_factors(
        attendance, internal_marks, assignment_delay_days,
        fee_delay_days, engagement_score, sentiment_result["risk_score"]
    )
    
    intervention_plan = generate_intervention(
        academic_result["risk_level"],
        weak_areas
    )
    
    return {
        "student_id": student_data.get("student_id", "UNKNOWN"),
        "academic_risk_score": academic_result["academic_risk_score"],
        "sentiment_score": sentiment_result["risk_score"],
        "sentiment_details": {
            "polarity": sentiment_result["polarity"],
            "emotion_label": sentiment_result["emotion_label"]
        },
        "final_risk_score": final_risk_score,
        "risk_category": risk_category,
        "risk_level": academic_result["risk_level"],
        "weak_areas": weak_areas,
        "contributing_factors": contributing_factors,
        "intervention_plan": intervention_plan,
        "prediction_probabilities": academic_result["probabilities"]
    }
