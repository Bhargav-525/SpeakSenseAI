import re
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

# List of typical conversational filler words and phrases
FILLER_WORDS = {"um", "uh", "like", "actually", "basically"}
FILLER_PHRASES = ["you know", "y'know"]

def clean_and_tokenize(text: str) -> List[str]:
    """
    Cleans lowercase text and tokenizes into words, retaining apostrophes in contractions.
    """
    clean_text = re.sub(r"[^\w\s\']", "", text.lower())
    return clean_text.split()

def calculate_fluency_score(word_count: int, duration_seconds: float) -> int:
    """
    Calculates Fluency score (0-100) based on Words Per Minute (WPM).
    Target pace: 110 - 150 WPM. Slow pacing (<110 WPM) or rapid pacing (>150 WPM)
    proportionally decreases the fluency score.
    """
    if duration_seconds <= 0 or word_count == 0:
        return 0

    wpm = (word_count / duration_seconds) * 60.0

    if 110 <= wpm <= 150:
        score = 100
    elif wpm < 110:
        # Slow pacing step-down: 110 WPM = 100, 60 WPM = 40
        score = int(100 - (110 - wpm) * 1.2)
    else:
        # Fast pacing step-down: 150 WPM = 100, 200 WPM = 40
        score = int(100 - (wpm - 150) * 1.2)

    return max(0, min(100, score))

def calculate_clarity_score(transcript: str, words: List[str]) -> int:
    """
    Calculates Communication Clarity score (0-100) based on multiple deterministic signals:
    - Average sentence length
    - Readability (characters per word)
    - Run-on sentences (>25 words)
    - Immediate repeated words (e.g. "the the")
    """
    word_count = len(words)
    if word_count == 0:
        return 0

    # Parse sentences
    sentences = [s.strip() for s in re.split(r"[.!?]+", transcript) if s.strip()]
    sentence_count = len(sentences)
    avg_sentence_len = word_count / sentence_count if sentence_count > 0 else 0

    deductions = 0

    # 1. Average sentence length signal (conversational ideal: 10 - 20 words)
    if avg_sentence_len > 20:
        deductions += int((avg_sentence_len - 20) * 1.5)
    elif avg_sentence_len < 10 and word_count > 5:
        deductions += int((10 - avg_sentence_len) * 2.0)

    # 2. Readability signal (standard word character count, ideal: 3.8 - 4.8 characters/word)
    avg_word_len = sum(len(w) for w in words) / word_count
    if avg_word_len > 4.8:
        deductions += int((avg_word_len - 4.8) * 25)
    elif avg_word_len < 3.8 and word_count > 5:
        deductions += int((3.8 - avg_word_len) * 25)

    # 3. Repeated consecutive duplicate words
    consecutive_repeats = 0
    for i in range(len(words) - 1):
        if words[i] == words[i + 1]:
            consecutive_repeats += 1
    deductions += (consecutive_repeats * 5)

    # 4. Run-on sentences (> 25 words)
    run_on_count = 0
    for s in sentences:
        if len(s.split()) > 25:
            run_on_count += 1
    deductions += (run_on_count * 8)

    score = 100 - deductions
    return max(0, min(100, score))

def calculate_vocabulary_score(words: List[str]) -> int:
    """
    Calculates Vocabulary Usage score (0-100) using Type-Token Ratio (TTR)
    adjusted for conversation norms.
    """
    word_count = len(words)
    if word_count == 0:
        return 0

    unique_words = set(words)
    ttr = len(unique_words) / word_count

    # Scale TTR: conversational speech is rich when TTR is > 0.65.
    if word_count < 10:
        score = int(ttr * 100) # prevent over-penalizing short test sentences
    else:
        score = int(ttr * 125)

    return max(0, min(100, score))

def calculate_confidence_score(words: List[str], raw_text: str) -> int:
    """
    Calculates Speaking Confidence score (0-100) based on hesitation and filler word frequencies.
    """
    word_count = len(words)
    if word_count == 0:
        return 0

    # Count fillers
    filler_count = 0
    for w in words:
        if w in FILLER_WORDS:
            filler_count += 1
            
    # Check multi-word phrase patterns
    lower_text = raw_text.lower()
    for phrase in FILLER_PHRASES:
        filler_count += lower_text.count(phrase)

    # Filler ratio penalty (e.g. 5% fillers drops score by 15-20 points)
    filler_ratio = filler_count / word_count
    deductions = int(filler_ratio * 300) + (filler_count * 2)

    score = 100 - deductions
    return max(0, min(100, score))

def determine_performance_category(overall_score: int) -> str:
    """
    Categorizes the overall performance score.
    """
    if 90 <= overall_score <= 100:
        return "Excellent"
    elif 75 <= overall_score <= 89:
        return "Good"
    elif 60 <= overall_score <= 74:
        return "Average"
    else:
        return "Needs Improvement"

def score_transcript(transcript: str, duration_seconds: float) -> Dict[str, Any]:
    """
    Calculates and returns complete deterministic evaluation scores for a transcribed audio snippet.
    Handles error cases (empty logs, very short transcripts) dynamically.
    """
    if not transcript or not transcript.strip():
        return {
            "fluency": 0,
            "clarity": 0,
            "vocabulary": 0,
            "confidence": 0,
            "overall": 0,
            "category": "Needs Improvement"
        }

    words = clean_and_tokenize(transcript)
    word_count = len(words)

    # If transcript has no alphanumeric tokens, return empty stats safely
    if word_count == 0:
        return {
            "fluency": 0,
            "clarity": 0,
            "vocabulary": 0,
            "confidence": 0,
            "overall": 0,
            "category": "Needs Improvement"
        }

    # Under-duration check (0.1s check to prevent divisions by zero)
    effective_duration = max(0.1, duration_seconds)

    fluency = calculate_fluency_score(word_count, effective_duration)
    clarity = calculate_clarity_score(transcript, words)
    vocabulary = calculate_vocabulary_score(words)
    confidence = calculate_confidence_score(words, transcript)

    # Calculate overall weighted average score
    # Communication Clarity (30%), Fluency (25%), Speaking Confidence (25%), Vocabulary Usage (20%)
    overall = int(
        (clarity * 0.30) +
        (fluency * 0.25) +
        (confidence * 0.25) +
        (vocabulary * 0.20)
    )

    category = determine_performance_category(overall)

    return {
        "fluency": fluency,
        "clarity": clarity,
        "vocabulary": vocabulary,
        "confidence": confidence,
        "overall": overall,
        "category": category
    }
