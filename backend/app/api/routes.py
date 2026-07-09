import os
import uuid
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, File, UploadFile, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field

from backend.app.config.settings import settings
from backend.app.database.session import get_db
from backend.app.database import crud
from backend.app.models.evaluation import EvaluationModel

logger = logging.getLogger(__name__)

router = APIRouter()

# --------------------------------------------------------------------------
# PYDANTIC RESPONSE & REQUEST MODELS
# --------------------------------------------------------------------------

class HealthResponse(BaseModel):
    status: str
    database: str
    app_name: str

class UploadResponse(BaseModel):
    status: str
    file_id: str
    filename: str
    filepath: str
    file_size_bytes: int

class EvaluationEngineResponse(BaseModel):
    transcript: str
    language: str
    duration: float
    fluency_score: int
    clarity_score: int
    vocabulary_score: int
    confidence_score: int
    overall_score: int
    performance_category: str

class EvaluationGeminiResponse(BaseModel):
    id: str
    transcript: str
    language: str
    duration: float
    fluency_score: int
    clarity_score: int
    vocabulary_score: int
    confidence_score: int
    overall_score: int
    performance_category: str
    strengths: List[str]
    improvements: List[str]
    suggestions: List[str]
    summary: str

# ----------------- INACTIVE STRUCTURES FOR FUTURE PHASES -----------------
class ScoreBreakdown(BaseModel):
    overall: int
    fluency: int
    clarity: int
    vocabulary: int
    confidence: int

class FeedbackSection(BaseModel):
    strengths: List[str]
    improvements: List[str]
    suggestions: List[str]
    summary: str

class EvaluationResponse(BaseModel):
    id: str
    date: str
    rawDate: str
    duration: float
    wpm: int
    fillerCount: int
    transcript: str
    scores: ScoreBreakdown
    feedback: FeedbackSection
    language: str
    performance_category: str
# --------------------------------------------------------------------------

class AnalyzeRequest(BaseModel):
    file_id: str = Field(..., description="Unique filename or ID returned from upload endpoint")
    manual_transcript: Optional[str] = Field(None, description="Optional manual transcript fallback if offline")
    language: Optional[str] = Field("auto", description="Forced language selection option (e.g. auto, english, hindi, etc.)")

class DeleteResponse(BaseModel):
    status: str
    message: str

# --------------------------------------------------------------------------
# AUDIO MIME TYPE & SIGNATURE CONSTANTS
# --------------------------------------------------------------------------
ALLOWED_EXTENSIONS = {".wav", ".mp3", ".m4a", ".ogg", ".webm"}
MAX_FILENAME_LENGTH = 100
MAX_FILE_SIZE = settings.MAX_CONTENT_LENGTH  # 20MB

ALLOWED_MIME_TYPES = {
    # WAV
    "audio/wav", "audio/x-wav", "audio/wave", "audio/x-pn-wav",
    # MP3
    "audio/mpeg", "audio/mp3",
    # M4A / MP4
    "audio/x-m4a", "audio/m4a", "audio/mp4",
    # OGG
    "audio/ogg", "audio/x-ogg", "application/ogg",
    # WEBM
    "audio/webm", "video/webm", "audio/x-webm"
}

# --------------------------------------------------------------------------
# ENDPOINTS
# --------------------------------------------------------------------------

@router.get("/", response_model=HealthResponse)
async def get_index():
    """
    Root endpoint for SpeakSense AI API server.
    """
    logger.info("Index route accessed.")
    return HealthResponse(
        status="running",
        database="connected",
        app_name=settings.APP_NAME
    )

@router.get("/health", response_model=HealthResponse)
async def get_health(db: AsyncSession = Depends(get_db)):
    """
    Checks backend service status and verifies active DB connection.
    """
    logger.info("Health check path pinged.")
    try:
        # Simple query to check SQLite status
        from sqlalchemy import text
        await db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        logger.error(f"Health check failed for SQLite database: {e}")
        db_status = "unhealthy"

    return HealthResponse(
        status="online",
        database=db_status,
        app_name=settings.APP_NAME
    )

@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_audio(file: UploadFile = File(...)):
    """
    Validates, de-duplicates, and uploads audio files locally.
    Enforces format constraints (WAV, M4A, OGG), file size targets (<20MB),
    and files integrity checks.
    """
    logger.info(f"Received audio upload request: name='{file.filename}'")

    if not file.filename:
        logger.warning("Empty file upload attempted.")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing file. Please submit valid files."
        )

    # 1. Filename length validation
    if len(file.filename) > MAX_FILENAME_LENGTH:
        logger.warning("Filename limit exceeded.")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Filename exceeds maximum length limit of {MAX_FILENAME_LENGTH} characters."
        )

    # 2. Extension validation
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        logger.warning(f"Unsupported format uploaded: {ext}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported audio format: '{ext}'. Supported formats: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # 3. MIME type validation
    if file.content_type not in ALLOWED_MIME_TYPES:
        logger.warning(f"Invalid MIME type upload: {file.content_type}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid MIME type: '{file.content_type}'. Must be WAV, M4A, or OGG."
        )

    # Make upload target directories
    upload_dir = settings.AUDIO_UPLOAD_DIR
    os.makedirs(upload_dir, exist_ok=True)

    # 4. Save to temporary storage with size checks limits
    unique_id = uuid.uuid4().hex
    safe_filename = f"{unique_id}{ext}"
    dest_path = os.path.join(upload_dir, safe_filename)

    total_bytes = 0
    try:
        with open(dest_path, "wb") as buffer:
            while chunk := await file.read(8192):
                total_bytes += len(chunk)
                
                # Max length size checks
                if total_bytes > MAX_FILE_SIZE:
                    logger.warning(f"File size limit exceeded during transfer (bytes written={total_bytes}).")
                    buffer.close()
                    if os.path.exists(dest_path):
                        os.remove(dest_path)
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="File is too large. Audio files must not exceed 20MB."
                    )
                buffer.write(chunk)
    except HTTPException:
        # Re-raise standard bad requests
        raise
    except Exception as e:
        logger.error(f"Error saving upload files: {e}")
        if os.path.exists(dest_path):
            os.remove(dest_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unexpected error saving files locally."
        )

    # 5. Check if file is empty
    if total_bytes == 0:
        logger.warning("Empty file body received.")
        if os.path.exists(dest_path):
            os.remove(dest_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Empty file uploaded. Please upload a valid microphone recording."
        )

    # 6. Basic corruption signature check: audio files must contain minimal frames check
    if total_bytes < 100:
        logger.warning("Audio signature corruption: file too small to contain valid metadata headers.")
        if os.path.exists(dest_path):
            os.remove(dest_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Corrupted audio file. Audio metadata header is incomplete."
        )

    logger.info(f"Successfully saved uploaded file: '{safe_filename}', size={total_bytes} bytes")
    return UploadResponse(
        status="uploaded",
        file_id=unique_id,
        filename=file.filename,
        filepath=dest_path,
        file_size_bytes=total_bytes
    )

@router.post("/analyze", response_model=EvaluationGeminiResponse)
async def analyze_speech(request: AnalyzeRequest, db: AsyncSession = Depends(get_db)):
    """
    Analyzes/transcribes the uploaded speech file using Whisper Tiny and
    runs the Communication Evaluation Engine (metrics based on scorer.py)
    integrated with Google Gemini qualitative feedback.
    """
    logger.info(f"Speech analysis requested for file: {request.file_id}")
    
    upload_dir = settings.AUDIO_UPLOAD_DIR
    if not os.path.exists(upload_dir):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Audios upload repository does not exist on disk."
        )

    # 1. Search for matching file
    matching_files = [f for f in os.listdir(upload_dir) if f.startswith(request.file_id)]
    if not matching_files:
        logger.warning(f"Audio file matching file_id '{request.file_id}' not found.")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Audio record target was not found. Please upload the file first."
        )

    target_file = os.path.join(upload_dir, matching_files[0])

    # 2. Run STT Transcription
    try:
        from backend.app.services.speech import transcribe_audio
        stt_result = transcribe_audio(target_file, language=request.language)
    except ValueError as val_err:
        logger.warning(f"Audio validation failed for file {request.file_id}: {val_err}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err)
        )
    except Exception as exc:
        logger.error(f"Error during audio transcription: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during audio transcription."
        )

    # 3. Process with Communication Evaluation Engine (Deterministic Scorer)
    try:
        from backend.app.services.scorer import score_transcript
        eval_result = score_transcript(
            transcript=stt_result["transcript"],
            duration_seconds=stt_result["duration"]
        )
    except Exception as exc:
        logger.error(f"Error during deterministic clarity scoring: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred during speech scoring."
        )

    # 4. Retrieve Qualitative AI Feedback from Gemini
    try:
        from backend.app.services.llm import generate_coach_feedback
        ai_feedback = await generate_coach_feedback(
            transcript=stt_result["transcript"],
            scores={
                "fluency": eval_result["fluency"],
                "clarity": eval_result["clarity"],
                "vocabulary": eval_result["vocabulary"],
                "confidence": eval_result["confidence"],
                "overall": eval_result["overall"]
            },
            category=eval_result["category"],
            api_key=settings.GEMINI_API_KEY
        )
    except Exception as exc:
        logger.error(f"Unanticipated failure running LLM service: {exc}", exc_info=True)
        from backend.app.services.llm import FALLBACK_AI_FEEDBACK
        ai_feedback = FALLBACK_AI_FEEDBACK

    # 5. Persist the completed evaluation in SQLite database
    eval_id = str(uuid.uuid4())
    try:
        import re
        words = stt_result["transcript"].split()
        word_count = len(words)
        wpm = int((word_count / max(0.1, stt_result["duration"])) * 60)
        
        # Calculate fillers
        from backend.app.services.scorer import FILLER_WORDS, FILLER_PHRASES
        filler_count = 0
        for w in words:
            clean_w = re.sub(r"[^\w\s\']", "", w.lower())
            if clean_w in FILLER_WORDS:
                filler_count += 1
        lower_trans = stt_result["transcript"].lower()
        for phrase in FILLER_PHRASES:
            filler_count += lower_trans.count(phrase)

        db_eval = EvaluationModel(
            id=eval_id,
            audio_filename=os.path.basename(target_file),
            audio_filepath=target_file,
            duration_seconds=stt_result["duration"],
            word_count=word_count,
            words_per_minute=wpm,
            filler_word_count=filler_count,
            transcript=stt_result["transcript"],
            overall_score=eval_result["overall"],
            fluency_score=eval_result["fluency"],
            clarity_score=eval_result["clarity"],
            vocabulary_score=eval_result["vocabulary"],
            confidence_score=eval_result["confidence"],
            detected_language=stt_result["language"],
            performance_category=eval_result["category"],
            summary=ai_feedback["summary"]
        )
        db_eval.strengths = ai_feedback["strengths"]
        db_eval.improvements = ai_feedback["improvements"]
        db_eval.suggestions = ai_feedback["suggestions"]

        await crud.create_evaluation(db, db_eval)
        await db.commit()
        logger.info(f"Successfully saved evaluation record in SQLite with ID: {eval_id}")
    except Exception as exc:
        logger.error(f"Error persisting evaluation record to SQL database: {exc}", exc_info=True)
        # Fallback to file_id if database fails
        eval_id = request.file_id

    # Return the transcript, language, duration, calculated scores, qualitative LLM feedback, and unique ID
    return EvaluationGeminiResponse(
        id=eval_id,
        transcript=stt_result["transcript"],
        language=stt_result["language"],
        duration=stt_result["duration"],
        fluency_score=eval_result["fluency"],
        clarity_score=eval_result["clarity"],
        vocabulary_score=eval_result["vocabulary"],
        confidence_score=eval_result["confidence"],
        overall_score=eval_result["overall"],
        performance_category=eval_result["category"],
        strengths=ai_feedback["strengths"],
        improvements=ai_feedback["improvements"],
        suggestions=ai_feedback["suggestions"],
        summary=ai_feedback["summary"]
    )

# ----------------- ACTIVE ENDPOINTS FOR HISTORY & PDF REPORTS -----------------
@router.get("/history", response_model=List[EvaluationResponse])
async def get_history(db: AsyncSession = Depends(get_db)):
    """
    Fetches the history of all processed evaluations stored in SQLite database.
    """
    try:
        evaluations = await crud.get_evaluations(db)
        return [eval.to_dict() for eval in evaluations]
    except Exception as exc:
        logger.error(f"Failed to retrieve evaluation history from SQLite: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database is currently unavailable. History could not be loaded."
        )

@router.get("/report/{id}", response_model=EvaluationResponse)
async def get_report(id: str, db: AsyncSession = Depends(get_db)):
    """
    Retrieves details for a specific historical evaluation report.
    """
    try:
        db_eval = await crud.get_evaluation_by_id(db, id)
        if not db_eval:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Speech report with ID '{id}' was not found in database records."
            )
        return db_eval.to_dict()
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Failed to fetch speech report ID '{id}': {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal database failure while retrieving valuation report."
        )

@router.delete("/history/{id}", response_model=DeleteResponse)
async def delete_history_item(id: str, db: AsyncSession = Depends(get_db)):
    """
    Deletes the matching evaluation record from the SQLite database history.
    """
    try:
        success = await crud.delete_evaluation(db, id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Speech report with ID '{id}' not found. Deletion failed."
            )
        await db.commit()
        return DeleteResponse(status="deleted", message="Evaluation history item removed successfully.")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Failed to delete evaluation record with ID '{id}': {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to discard records from database history."
        )

@router.get("/report/{id}/pdf")
async def download_report_pdf(id: str, db: AsyncSession = Depends(get_db)):
    """
    Generates and downloads a clean, professional ReportLab PDF document for a speech evaluation.
    """
    try:
        db_eval = await crud.get_evaluation_by_id(db, id)
        if not db_eval:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Speech report card with ID '{id}' does not exist."
            )
        
        # Build document payload in memory
        eval_data = db_eval.to_dict()
        
        from backend.app.services.pdf import build_evaluation_pdf
        pdf_buffer = build_evaluation_pdf(eval_data)
        
        from fastapi.responses import StreamingResponse
        filename = f"SpeakSense_Report_{id[:8]}.pdf"
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Failed to compile PDF document for ID '{id}': {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ReportLab compiler encountered a failure while generating the PDF document."
        )
