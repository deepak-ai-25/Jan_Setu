from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.voice_service import VoiceService

router = APIRouter(prefix="/api/voice", tags=["Multilingual Voice Assistant"])

@router.post("/transcribe")
async def transcribe_audio_endpoint(
    audio_file: UploadFile = File(...),
    language: str = Form("kn")
):
    """
    Modular STT endpoint accepting citizen audio recordings.
    Supports: kn (Kannada), hi (Hindi), en (English), te (Telugu), ta (Tamil), ml (Malayalam)
    """
    content = await audio_file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty audio recording.")

    # Normalize and validate language parameter
    lang_code = language.lower().strip()
    supported_languages = ["kn", "hi", "en", "te", "ta", "ml"]
    if lang_code not in supported_languages:
        lang_code = "kn"  # Default to Kannada
        print(f"[VoiceRouter] Invalid language '{language}', defaulting to 'kn'")

    print(f"[VoiceRouter] Transcribing audio in language: {lang_code}")

    result = await VoiceService.transcribe_audio(
        file_bytes=content,
        filename=audio_file.filename or "recording.webm",
        language=lang_code
    )
    return result

@router.post("/synthesize")
def synthesize_speech_endpoint(
    text: str = Form(...),
    language: str = Form("kn")
):
    """
    Modular TTS configuration and audio instruction generator.
    Supports: kn (Kannada), hi (Hindi), en (English), te (Telugu), ta (Tamil), ml (Malayalam)
    """
    # Normalize and validate language parameter
    lang_code = language.lower().strip()
    supported_languages = ["kn", "hi", "en", "te", "ta", "ml"]
    if lang_code not in supported_languages:
        lang_code = "kn"  # Default to Kannada
        print(f"[VoiceRouter] Invalid language '{language}', defaulting to 'kn'")

    print(f"[VoiceRouter] Synthesizing speech in language: {lang_code}")

    return VoiceService.synthesize_speech(text=text, language=lang_code)
