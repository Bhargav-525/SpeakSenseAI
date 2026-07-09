from sqlalchemy import Column, String, Integer, Float, DateTime, Text
from datetime import datetime
import json
from backend.app.database.session import Base

class EvaluationModel(Base):
    """
    SQLAlchemy Model representing a SpeakSense AI Speech Evaluation record.
    Prepares the schema required for Evaluation History, Reports, and Progress Tracking.
    """
    __tablename__ = "evaluations"

    id = Column(String(50), primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Audio Properties
    audio_filename = Column(String(255), nullable=True)
    audio_filepath = Column(String(512), nullable=True)
    duration_seconds = Column(Float, default=0.0)
    word_count = Column(Integer, default=0)
    words_per_minute = Column(Integer, default=0)
    filler_word_count = Column(Integer, default=0)
    
    # Speech Transcript
    transcript = Column(Text, nullable=False)
    
    # Analytical Scores (0-100)
    overall_score = Column(Integer, default=0)
    fluency_score = Column(Integer, default=0)
    clarity_score = Column(Integer, default=0)
    vocabulary_score = Column(Integer, default=0)
    confidence_score = Column(Integer, default=0)
    
    # Qualitative Feedback Checkpoints (Stored as JSON serializations)
    strengths_json = Column(Text, default="[]")
    improvements_json = Column(Text, default="[]")
    suggestions_json = Column(Text, default="[]")
    summary = Column(Text, default="")
    detected_language = Column(String(50), default="English")
    performance_category = Column(String(50), default="Needs Improvement")

    @property
    def strengths(self):
        try:
            return json.loads(self.strengths_json)
        except Exception:
            return []

    @strengths.setter
    def strengths(self, value):
        self.strengths_json = json.dumps(value)

    @property
    def improvements(self):
        try:
            return json.loads(self.improvements_json)
        except Exception:
            return []

    @improvements.setter
    def improvements(self, value):
        self.improvements_json = json.dumps(value)

    @property
    def suggestions(self):
        try:
            return json.loads(self.suggestions_json)
        except Exception:
            return []

    @suggestions.setter
    def suggestions(self, value):
        self.suggestions_json = json.dumps(value)
        
    def to_dict(self):
        """
        Converts configuration records into API JSON compatible dictionaries.
        """
        return {
            "id": self.id,
            "date": self.created_at.strftime("%b %d, %Y, %I:%M %p") if self.created_at else "",
            "rawDate": self.created_at.isoformat() if self.created_at else "",
            "duration": self.duration_seconds,
            "wpm": self.words_per_minute,
            "fillerCount": self.filler_word_count,
            "transcript": self.transcript,
            "language": self.detected_language,
            "performance_category": self.performance_category,
            "scores": {
                "overall": self.overall_score,
                "fluency": self.fluency_score,
                "clarity": self.clarity_score,
                "vocabulary": self.vocabulary_score,
                "confidence": self.confidence_score
            },
            "feedback": {
                "strengths": self.strengths,
                "improvements": self.improvements,
                "suggestions": self.suggestions,
                "summary": self.summary
            }
        }
