from textblob import TextBlob
import re
import warnings

# Suppress TextBlob warnings
warnings.filterwarnings('ignore', category=UserWarning)

def clean_text(text: str) -> str:
    if not text:
        return ""
    text = text.lower()
    text = re.sub(r'[^\w\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def get_emotion_label(polarity: float) -> str:
    if polarity >= 0.5:
        return "Very Positive"
    elif polarity >= 0.1:
        return "Positive"
    elif polarity >= -0.1:
        return "Neutral"
    elif polarity >= -0.5:
        return "Negative"
    else:
        return "Very Negative"

def analyze_sentiment(text: str) -> dict:
    if not text or not text.strip():
        return {
            "polarity": 0.0,
            "emotion_label": "Neutral",
            "risk_score": 50
        }
    
    try:
        cleaned_text = clean_text(text)
        blob = TextBlob(cleaned_text)
        
        # TextBlob's sentiment.polarity is between -1.0 and 1.0
        polarity = blob.sentiment.polarity
        
        emotion_label = get_emotion_label(polarity)
        
        # Risk score: 0 (most positive) to 100 (most negative)
        # (1 - (polarity + 1) / 2) * 100
        # Polarity 1 -> Risk 0; Polarity -1 -> Risk 100
        risk_score = int(((1 - (polarity + 1) / 2)) * 100)
        
        return {
            "polarity": round(polarity, 3),
            "emotion_label": emotion_label,
            "risk_score": risk_score
        }
        
    except Exception as e:
        print(f"Sentiment analysis error: {e}")
        # Fallback to neutral sentiment
        return {
            "polarity": 0.0,
            "emotion_label": "Neutral",
            "risk_score": 50
        }

def get_sentiment_examples():
    return [
        {"text": "I love this class! Learning so much!", "expected_polarity": 0.5},
        {"text": "Everything is going great!", "expected_polarity": 0.6},
        {"text": "I feel okay about the course.", "expected_polarity": 0.0},
        {"text": "This is difficult and stressful.", "expected_polarity": -0.4},
        {"text": "I hate everything about this.", "expected_polarity": -0.8}
    ]
