import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import pickle
import os
import warnings
from typing import Tuple, Dict, Any, Optional
import sklearn

# Suppress sklearn warnings
warnings.filterwarnings('ignore', category=UserWarning)
warnings.filterwarnings('ignore', category=FutureWarning)

MODEL_PATH = "model.pkl"
SCALER_PATH = "scaler.pkl"
DATA_PATH = "training_data.csv"

# Global cache for model and scaler
_cached_model: Optional[RandomForestClassifier] = None
_cached_scaler: Optional[StandardScaler] = None

def get_sklearn_version() -> str:
    return sklearn.__version__

def check_model_compatibility() -> bool:
    """Check if existing model is compatible with current sklearn version"""
    if not os.path.exists(MODEL_PATH):
        return False
    
    try:
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        
        # Try to access model attributes to check compatibility
        _ = model.n_features_in_
        _ = model.n_classes_
        return True
        
    except Exception as e:
        print(f"Model compatibility check failed: {e}")
        return False

def load_data(file_path: str = DATA_PATH) -> pd.DataFrame:
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Data file not found at {file_path}")
    df = pd.read_csv(file_path)
    return df

def prepare_features(df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray]:
    feature_columns = ['attendance', 'internal_marks', 'assignment_delay_days', 
                       'fee_delay_days', 'engagement_score']
    
    # Check if all required columns exist
    missing = [col for col in feature_columns if col not in df.columns]
    if missing:
        raise ValueError(f"Missing required columns: {missing}")
        
    X = df[feature_columns].values
    y = df['risk_level'].values
    
    return X, y

def train_model(file_path: str = DATA_PATH) -> Tuple[RandomForestClassifier, StandardScaler]:
    global _cached_model, _cached_scaler
    
    print(f"Training new model with sklearn {get_sklearn_version()}...")
    
    # Remove old model files if they exist
    if os.path.exists(MODEL_PATH):
        os.remove(MODEL_PATH)
        print("Removed old model file")
    if os.path.exists(SCALER_PATH):
        os.remove(SCALER_PATH)
        print("Removed old scaler file")
    
    print(f"Loading data from {file_path}...")
    df = load_data(file_path)
    
    print("Preparing features...")
    X, y = prepare_features(df)
    
    print("Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print("Scaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    print("Training Random Forest model...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train_scaled, y_train)
    
    train_accuracy = model.score(X_train_scaled, y_train)
    test_accuracy = model.score(X_test_scaled, y_test)
    print(f"Training Accuracy: {train_accuracy:.4f}")
    print(f"Test Accuracy: {test_accuracy:.4f}")
    
    print(f"Saving model to {MODEL_PATH}...")
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"Saving scaler to {SCALER_PATH}...")
    with open(SCALER_PATH, 'wb') as f:
        pickle.dump(scaler, f)
    
    _cached_model = model
    _cached_scaler = scaler
    
    print("Model training completed successfully!")
    return model, scaler

def load_trained_model() -> Tuple[RandomForestClassifier, StandardScaler]:
    global _cached_model, _cached_scaler
    
    if _cached_model is not None and _cached_scaler is not None:
        return _cached_model, _cached_scaler

    # Check if model exists and is compatible
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        print("Model or scaler not found. Training new model...")
        return train_model()
    
    if not check_model_compatibility():
        print("Model version incompatible. Retraining...")
        return train_model()
    
    try:
        print(f"Loading existing model trained with scikit-learn==1.5.2.")
        with open(MODEL_PATH, 'rb') as f:
            _cached_model = pickle.load(f)
        with open(SCALER_PATH, 'rb') as f:
            _cached_scaler = pickle.load(f)
        
        print("Model loaded successfully!")
        return _cached_model, _cached_scaler
        
    except Exception as e:
        print(f"Error loading model: {e}. Retraining...")
        return train_model()

def predict_risk(attendance: float, internal_marks: float, assignment_delay_days: int,
                 fee_delay_days: int, engagement_score: float) -> Dict[str, Any]:
    try:
        model, scaler = load_trained_model()
        
        # Ensure features are in correct order
        features = np.array([[attendance, internal_marks, assignment_delay_days,
                             fee_delay_days, engagement_score]])
        
        # Validate feature dimensions
        if features.shape[1] != 5:
            raise ValueError(f"Expected 5 features, got {features.shape[1]}")
        
        features_scaled = scaler.transform(features)
        
        prediction = int(model.predict(features_scaled)[0])
        probabilities = model.predict_proba(features_scaled)[0]
        
        # Risk Score Calculation:
        # Classes: 0 (Low), 1 (Medium), 2 (High)
        # Higher class index = Higher risk = Higher score.
        risk_score = int((probabilities[1] * 50) + (probabilities[2] * 100))
        
        risk_category = ["Low", "Medium", "High"][prediction]
        
        # Format probabilities for response
        prob_dict = {
            "low": round(float(probabilities[0]), 3),
            "medium": round(float(probabilities[1]), 3),
            "high": round(float(probabilities[2]), 3)
        }
        
        return {
            "risk_level": prediction,
            "risk_category": risk_category,
            "academic_risk_score": risk_score,
            "probabilities": prob_dict
        }
        
    except Exception as e:
        print(f"Prediction error: {e}")
        # Return safe default
        return {
            "risk_level": 1,
            "risk_category": "Medium",
            "academic_risk_score": 50,
            "probabilities": {"low": 0.33, "medium": 0.34, "high": 0.33}
        }

if __name__ == "__main__":
    # Test script
    try:
        train_model()
        print("\nModel training complete!")
        
        test_prediction = predict_risk(
            attendance=65,
            internal_marks=58,
            assignment_delay_days=15,
            fee_delay_days=5,
            engagement_score=40
        )
        print(f"\nTest prediction result: {test_prediction}")
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()
