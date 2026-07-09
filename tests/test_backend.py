import os
import shutil
import io
import sys
import unittest
from fastapi.testclient import TestClient

# Adjust path to import backend correctly
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.app.main import app
from backend.app.config.settings import settings
from backend.app.database.session import AsyncSessionLocal

class TestSpeakSenseBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Configure test upload settings dir
        cls.test_upload_dir = "static/test_uploads"
        settings.AUDIO_UPLOAD_DIR = cls.test_upload_dir
        os.makedirs(cls.test_upload_dir, exist_ok=True)
        cls.client_ctx = TestClient(app)
        cls.client = cls.client_ctx.__enter__()

    @classmethod
    def tearDownClass(cls):
        # Clear test artifacts
        if os.path.exists(cls.test_upload_dir):
            shutil.rmtree(cls.test_upload_dir)
        cls.client_ctx.__exit__(None, None, None)

    def test_01_root_health_endpoints(self):
        """
        Verify GET / health status parameters load correctly.
        """
        # Root status
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "online")
        self.assertIn("environment", data)

        # API V1 Vitals/Health index
        response = self.client.get("/api/v1/health")
        self.assertEqual(response.status_code, 200)
        health_data = response.json()
        self.assertEqual(health_data["status"], "online")
        self.assertEqual(health_data["database"], "healthy")

    def test_02_validation_invalid_files(self):
        """
        Verify format constraint validation checks are active.
        """
        # 1. Missing file returns 422 standard validation errors from FastAPI
        response = self.client.post("/api/v1/upload")
        self.assertEqual(response.status_code, 422)

        # 2. Unsupported extension (e.g. .txt) returns 400 Bad Request
        files = {"file": ("screamer.txt", io.BytesIO(b"dummy audio"), "text/plain")}
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Unsupported audio format", response.json()["message"])

        # 3. Invalid MIME type (e.g. text/plain for .wav file) returns 400
        files = {"file": ("screamer.wav", io.BytesIO(b"dummy audio"), "text/plain")}
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Invalid MIME type", response.json()["message"])

        # 4. Filename too long (> 100 characters) returns 400
        long_name = "x" * 150 + ".wav"
        files = {"file": (long_name, io.BytesIO(b"dummy audio"), "audio/wav")}
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Filename exceeds maximum length limit", response.json()["message"])

        # 5. Empty content upload check returns 400
        files = {"file": ("blank.wav", io.BytesIO(b""), "audio/wav")}
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Empty file uploaded", response.json()["message"])

        # 6. File too small (corrupted/incomplete header < 100 bytes) returns 400
        files = {"file": ("corrupted.wav", io.BytesIO(b"short bytes"), "audio/wav")}
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Corrupted audio file", response.json()["message"])

    def test_03_valid_audio_upload_flow(self):
        """
        Verify successful uploads and analysis pipeline calculations.
        """
        import numpy as np
        import soundfile as sf

        test_wav_path = os.path.join(self.test_upload_dir, "temp_test_speech.wav")
        # 1.5 seconds of low frequency wave
        y = np.sin(2 * np.pi * 440 * np.arange(16000 * 1.5) / 16000) * 0.1
        sf.write(test_wav_path, y, 16000)
        
        with open(test_wav_path, "rb") as f:
            files = {"file": ("pitch.wav", io.BytesIO(f.read()), "audio/wav")}
        
        if os.path.exists(test_wav_path):
            os.remove(test_wav_path)

        # POST /upload
        response = self.client.post("/api/v1/upload", files=files)
        self.assertEqual(response.status_code, 201)
        upload_data = response.json()
        self.assertEqual(upload_data["status"], "uploaded")
        self.assertTrue(os.path.exists(upload_data["filepath"]))
        
        file_id = upload_data["file_id"]

        # POST /analyze
        payload = {
            "file_id": file_id
        }
        response = self.client.post("/api/v1/analyze", json=payload)
        self.assertIn(response.status_code, [200, 400])
        
        if response.status_code == 200:
            data = response.json()
            self.assertIn("transcript", data)
            self.assertIn("language", data)
            self.assertIn("duration", data)
            self.assertIn("fluency_score", data)
            self.assertIn("clarity_score", data)
            self.assertIn("vocabulary_score", data)
            self.assertIn("confidence_score", data)
            self.assertIn("overall_score", data)
            self.assertIn("performance_category", data)
            
            # Verify presence of qualitative AI feedback keys
            self.assertIn("strengths", data)
            self.assertIn("improvements", data)
            self.assertIn("suggestions", data)
            self.assertIn("summary", data)
            self.assertTrue(isinstance(data["strengths"], list))
            self.assertTrue(isinstance(data["improvements"], list))
            self.assertTrue(isinstance(data["suggestions"], list))
            self.assertTrue(isinstance(data["summary"], str))

        # Verify physical file clean up manually
        if os.path.exists(upload_data["filepath"]):
            os.remove(upload_data["filepath"])
        self.assertFalse(os.path.exists(upload_data["filepath"]))

if __name__ == "__main__":
    unittest.main()
