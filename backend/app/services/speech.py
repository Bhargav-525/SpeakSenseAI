import os
import shutil
import subprocess
import logging
import numpy as np
import librosa
from transformers import pipeline
from backend.app.config.settings import settings

logger = logging.getLogger(__name__)

# Global reference to prevent reloading for every request
asr_pipeline = None

def load_whisper_model():
    """
    Initializes and caches the Whisper ASR pipeline on CPU.
    Called once during FastAPI server startup.
    """
    global asr_pipeline
    if asr_pipeline is not None:
        return asr_pipeline

    model_name = settings.WHISPER_MODEL_NAME or "tiny"
    if not model_name.startswith("openai/whisper-"):
        model_id = f"openai/whisper-{model_name}"
    else:
        model_id = model_name

    logger.info(f"Initializing Whisper STT model '{model_id}' on CPU (framework='pt')...")
    try:
        asr_pipeline = pipeline(
            "automatic-speech-recognition",
            model=model_id,
            device="cpu",
            framework="pt"
        )
        logger.info(f"Whisper STT model '{model_id}' loaded successfully and cached.")
        return asr_pipeline
    except Exception as e:
        logger.error(f"Failed to load Whisper STT model '{model_id}': {e}", exc_info=True)
        if model_id != "openai/whisper-tiny":
            logger.warning("Attempting fallback to openai/whisper-tiny...")
            try:
                asr_pipeline = pipeline(
                    "automatic-speech-recognition",
                    model="openai/whisper-tiny",
                    device="cpu",
                    framework="pt"
                )
                logger.info("Whisper Tiny STT model loaded successfully as fallback.")
                return asr_pipeline
            except Exception as fe:
                logger.critical(f"Fallback to Whisper Tiny failed: {fe}", exc_info=True)
        raise RuntimeError(f"Whisper Model Loading Failure: {e}")

def get_audio_duration(filepath: str) -> float:
    """
    Retrieves the duration of an audio file in seconds.
    Uses ffprobe if available, falling back to librosa/soundfile.
    """
    ffprobe_path = shutil.which("ffprobe")
    if ffprobe_path:
        try:
            cmd = [
                ffprobe_path,
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                filepath
            ]
            result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
            return float(result.stdout.strip())
        except Exception as e:
            logger.warning(f"ffprobe duration check failed: {e}")

    try:
        import soundfile as sf
        info = sf.info(filepath)
        return info.duration
    except Exception as e:
        logger.warning(f"soundfile duration check failed: {e}")

    try:
        y, sr = librosa.load(filepath, sr=None)
        return float(len(y) / sr) if sr > 0 else 0.0
    except Exception as e:
        logger.warning(f"librosa duration check failed: {e}")
        return 0.0

def transcribe_audio(filepath: str, language: str | None = None) -> dict:
    """
    Validates audio file, performs Whisper inference, 
    and returns a dictionary containing transcript, language, and duration.
    """
    global asr_pipeline
    if asr_pipeline is None:
        load_whisper_model()

    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Audio file not found: {filepath}")

    # 1. Verify file size is not empty
    if os.path.getsize(filepath) == 0:
        raise ValueError("Empty file. Audio transcript target cannot be parsed.")

    # 2. Verify file corruption & check for silence/no-speech using librosa
    try:
        # Load audio data to check robustness
        y, sr = librosa.load(filepath, sr=16000)
    except Exception as e:
        logger.error(f"Audio corruption check failed for '{filepath}': {e}")
        raise ValueError("Corrupted audio file. Audio metadata header is incomplete or unreadable.")

    if len(y) == 0:
        raise ValueError("No speech detected. The audio stream is empty.")

    # Check for absolute silence (threshold limit)
    max_amplitude = np.max(np.abs(y))
    if max_amplitude < 0.003:
        raise ValueError("No speech detected. The audio file is silent.")

    # 3. Transcribe audio with Whisper
    try:
        generate_kwargs = {}
        if language and language.lower() != "auto":
            # Map standard English/Hindi/etc. options to Whisper expected names
            lang_mapping = {
                "english": "english",
                "hindi": "hindi",
                "telugu": "telugu",
                "tamil": "tamil",
                "kannada": "kannada"
            }
            mapped_lang = lang_mapping.get(language.lower(), language.lower())
            generate_kwargs["language"] = mapped_lang

        result = asr_pipeline(filepath, return_language=True, generate_kwargs=generate_kwargs)
    except Exception as e:
        logger.error(f"Whisper inference failed on '{filepath}': {e}", exc_info=True)
        raise RuntimeError(f"Speech transcription timed out or experienced internal model errors.")

    transcript = result.get("text", "").strip()
    
    # 4. Check for empty transcription outcome
    if not transcript:
        raise ValueError("No speech detected. Whisper was unable to transcribe any verbal content.")

    # Detect language from chunks metadata
    detected_lang = "unknown"
    chunks = result.get("chunks", [])
    if chunks and len(chunks) > 0:
        detected_lang = chunks[0].get("language", "unknown")
    elif "language" in result:
        detected_lang = result.get("language", "unknown")

    # Format the language output string cleanly based on whether it is Auto or User Selected
    language_display_mapping = {
        "en": "English",
        "english": "English",
        "hi": "Hindi",
        "hindi": "Hindi",
        "te": "Telugu",
        "telugu": "Telugu",
        "ta": "Tamil",
        "tamil": "Tamil",
        "kn": "Kannada",
        "kannada": "Kannada"
    }

    raw_lang = detected_lang.lower() if isinstance(detected_lang, str) else ""
    resolved_lang = language_display_mapping.get(raw_lang, raw_lang.capitalize() or "English")
    
    if language and language.lower() != "auto":
        user_lang = language_display_mapping.get(language.lower(), language.capitalize())
        formatted_lang = f"{user_lang} (User Selected)"
    else:
        formatted_lang = f"{resolved_lang} (Auto)"

    # Get duration
    duration = get_audio_duration(filepath)

    return {
        "transcript": transcript,
        "language": formatted_lang,
        "duration": duration
    }
