# GravityShield - AI Early Risk Intelligence Platform

A hackathon-ready system that predicts early academic and emotional risk for students and generates AI-powered intervention plans.

## Features

- **Academic Risk Prediction**: RandomForest-based ML model using attendance, marks, assignment delays, fee delays, and engagement score
- **Sentiment Analysis**: NLP-based emotional risk detection from student feedback
- **Risk Engine**: Combined academic + emotional risk scoring
- **AI Intervention Generator**: Personalized intervention plans based on risk level and weak areas
- **AntiGravity Dashboard**: Modern UI with floating student nodes animation

## Tech Stack

### Backend
- Python 3.10+
- FastAPI
- Scikit-learn
- Pandas
- TextBlob
- SQLite

### Frontend
- React 18
- Vite
- Tailwind CSS
- Framer Motion
- Chart.js

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python start_server.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Access Points
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Project Structure

```
gravityshield/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── model.py            # ML model training & prediction
│   ├── sentiment.py        # Sentiment analysis
│   ├── risk_engine.py      # Risk calculation & intervention
│   ├── database.py         # SQLite database operations
│   ├── start_server.py     # Server startup script
│   ├── test_api.py         # API testing script
│   ├── sample_data.csv     # 300 synthetic student records
│   └── requirements.txt    # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/     # UI components
│   │   │   ├── RiskGauge.jsx
│   │   │   ├── StudentNodes.jsx
│   │   │   └── InterventionPanel.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── RiskInputForm.jsx
│   │   ├── api.js          # API client
│   │   ├── App.jsx         # Main application
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- Python 3.10+

### Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the backend server
python main.py
```

The backend will start at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start at `http://localhost:5173`

## API Endpoints

### POST /predict-risk
Predict risk for a student

**Request Body:**
```json
{
  "student_id": "STU001",
  "name": "John Doe",
  "email": "john@example.com",
  "attendance": 85,
  "internal_marks": 75,
  "assignment_delay_days": 2,
  "fee_delay_days": 0,
  "engagement_score": 70,
  "feedback_text": "I'm feeling okay about the course but struggling with assignments"
}
```

**Response:**
```json
{
  "student_id": "STU001",
  "academic_risk_score": 25,
  "sentiment_score": 45,
  "sentiment_details": {
    "polarity": -0.1,
    "emotion_label": "Neutral"
  },
  "final_risk_score": 33,
  "risk_category": "Medium Risk",
  "risk_level": 1,
  "weak_areas": ["Low Engagement"],
  "contributing_factors": [...],
  "intervention_plan": {
    "priority_level": "Monitor Closely",
    "general_actions": [...],
    "recommended_resources": [...],
    "specific_focus_areas": [...],
    "summary": "..."
  }
}
```

### GET /students
Get all students

### GET /student/{student_id}
Get specific student details

### GET /stats
Get risk distribution statistics

### POST /train-model
Retrain the ML model

## Postman Test Request

```bash
curl -X POST http://localhost:8000/predict-risk \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": "TEST001",
    "name": "Test Student",
    "attendance": 65,
    "internal_marks": 55,
    "assignment_delay_days": 15,
    "fee_delay_days": 5,
    "engagement_score": 40,
    "feedback_text": "I am struggling with the course and feeling overwhelmed"
  }'
```

## Deployment

### Backend (Render/Railway)
1. Create a new Python service
2. Set start command: `python main.py`
3. Add environment variables as needed

### Frontend (Vercel)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`

## ML Model Details

- **Algorithm**: RandomForestClassifier
- **Features**: attendance, internal_marks, assignment_delay_days, fee_delay_days, engagement_score
- **Target**: risk_level (0=Low, 1=Medium, 2=High)
- **Training Data**: 300 synthetic student records

## License

MIT License
