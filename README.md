# SpeakSense AI – AI-Powered Speech Coach

SpeakSense AI is a modern web application designed to help users evaluate and improve their spoken communication. Users can record their speech or upload audio to receive clear metric scores (fluency, clarity, vocabulary diversity, and confidence) along with generative AI coaching feedback, local progress tracking, and downloadable PDF reports.

## Features

- **Home Portal:** A welcoming dashboard introducing SpeakSense's core speech evaluation capabilities.
- **Evaluation Hub:** An interactive area supporting browser microphone capture and audio upload (WAV, MP3, etc.).
- **Automatic Speech-to-Text:** Instant, localized transcriptions powered by OpenAI's Whisper Tiny STT model.
- **Speech Metrics Scoring:** Real-time scoring out of 100% measuring vocabulary diversity, pacing, clarity, and filler word hangups.
- **Qualitative Coach Feedback:** Structural strengths, improvement items, and custom suggestions powered by Google Gemini AI.
- **Evaluation History & Analytics:** Retrieve and delete historical evaluations with search, sorting, and user score trend logs.
- **Professional PDF Reports:** Stream and download customized ReportLab PDF scorecards directly from the browser.

## Tech Stack

- **Frontend:** React, TypeScript, Lucide Icons, and custom CSS styling
- **Backend API:** Python, FastAPI
- **Database:** SQLite (per persisted database history with SQLAlchemy ORM)
- **Speech transcription:** Whisper Tiny
- **Generative AI:** Google Gemini Flash API (with robust local rule-based warning fallbacks)
- **PDF Generation:** ReportLab
- **Testing:** Python unittest

## Folder Structure

```text
SpeakSenseAI/
├── backend/                   # Python FastAPI Backend
│   └── app/
│       ├── api/               # REST Route Endpoints
│       ├── config/            # Settings and Log Configs
│       ├── database/          # SQLite Session Factory and ORM Helpers
│       ├── models/            # SQLAlchemy DB Models
│       └── services/          # Whisper, Deterministic Scorer, Gemini, & PDF Services
├── frontend/                  # React Front-End
│   ├── src/
│   │   ├── components/        # Home, Evaluation, History, Results, Footer
│   │   └── index.css          # Styling System Core
├── data/                      # Database Storage (SQLite File)
├── static/                    # Audio Upload Buffers
├── tests/                     # Backend Automated Tests
├── .gitignore                 # Excluded Git commits
├── .env.example               # Config Variables Template
├── requirements.txt           # Python backend dependencies manifest
└── README.md                  # Project Index Documentation
```

## Installation

1. Clone or download the codebase.
2. Open a terminal in the root folder.
3. Configure the virtual environment:
   ```bash
   python -m venv venv
   # Activate on Windows:
   venv\Scripts\activate
   # Activate on macOS/Linux:
   source venv/bin/activate
   ```
4. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

## Running the Project

1. **Start the Backend Server:**
   ```bash
   python -m uvicorn backend.app.main:app --port 8000
   ```
   *The backend will boot up, initialize SQLite tables, preload Whisper, and listen on port 8000.*

2. **Start the Frontend Client:**
   ```bash
   cd frontend
   npm run dev
   ```
   *The client dashboard will run and listen on `http://localhost:5173/`.*

## Environment Variables

Configure key-value settings in a `.env` file at the root:

```ini
APP_ENV=development
LOG_LEVEL=INFO
GEMINI_API_KEY=your_gemini_api_key_here
```
*Note: If no Gemini API key is supplied, SpeakSense AI falls back cleanly to placeholder coach recommendations.*

## Screenshots

- **Speaker Scorecard Dashboard:** `[Screenshot Placeholder: Evaluation Results View]`
- **History Logs & Trend Analytics:** `[Screenshot Placeholder: Historical Evaluations Portal]`

## Future Improvements

- Fully integration of audio waveform visualizer components.
- Advanced multilingual translation support during transcription.
- Detailed sentence-by-sentence feedback breakdowns.

## License

Distributed under the MIT License. Portfolios built under SmartBridge SkillWallet guidelines.
