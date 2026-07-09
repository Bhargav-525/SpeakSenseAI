import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Upload, FileAudio, Play, Loader2, AlertCircle, Sparkles, CheckCircle } from 'lucide-react';

interface SpeechEvaluationProps {
  onEvaluationComplete: (result: any) => void;
}

export function SpeechEvaluation({ onEvaluationComplete }: SpeechEvaluationProps) {
  // Navigation & View tabs
  const [activeTab, setActiveTab] = useState<'record' | 'upload'>('record');
  
  // Real Browser Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  // Selected file representation
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  
  // Audio Player Preview states
  const [playingPreview, setPlayingPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  // Pipeline execution loading states
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("auto");
  const [progressPct, setProgressPct] = useState<number>(0);
  const [buttonText, setButtonText] = useState<string>("Upload Audio");
  const [stages, setStages] = useState({
    upload: 'pending' as 'pending' | 'active' | 'completed' | 'failed',
    stt: 'pending' as 'pending' | 'active' | 'completed' | 'failed',
    scorer: 'pending' as 'pending' | 'active' | 'completed' | 'failed',
    feedback: 'pending' as 'pending' | 'active' | 'completed' | 'failed'
  });

  // Clean URLs & timers on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // 1. Live Browser Microphone Recording
  const startMicrophoneRecording = async () => {
    setValidationError(null);
    setSuccessBanner(null);
    audioChunksRef.current = [];
    setRecordTime(0);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setValidationError("Recording failure: Your browser does not support microphone capture API hooks.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Determine optimum supported mime type
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
        mimeType = 'audio/ogg';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        
        // Match extension based on recorded mime type
        let extension = ".webm";
        if (mimeType.includes("ogg")) extension = ".ogg";
        else if (mimeType.includes("mp4") || mimeType.includes("m4a")) extension = ".m4a";

        const recordingFile = new File(
          [audioBlob], 
          `Microphone_Recording_${Date.now()}${extension}`, 
          { type: mimeType }
        );

        validateAndSetFile(recordingFile);

        // Stop all track streams to release hardware device
        stream.getTracks().forEach(track => track.stop());
      };

      // Start recording & timer tick
      recorder.start();
      setIsRecording(true);
      timerIntervalRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error("Microphone access error:", err);
      setValidationError("Microphone permission denied. Please allow site audio access to capture speech.");
    }
  };

  const stopMicrophoneRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 2. Drag & Drop File Upload Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  // 3. Audio File Validation checks
  const validateAndSetFile = (file: File) => {
    setValidationError(null);
    setSuccessBanner(null);
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPlayingPreview(false);

    // Context A: Rejects large files over 20MB
    const MAX_SIZE_LIMIT = 20 * 1024 * 1024; // 20 megabytes
    if (file.size > MAX_SIZE_LIMIT) {
      setValidationError("Validation Error: File size exceeds the maximum limit of 20MB.");
      return;
    }

    // Context B: Empty files
    if (file.size === 0) {
      setValidationError("Validation Error: Upload file is empty. Please supply a valid audio source.");
      return;
    }

    // Context C: Filename length check
    if (file.name.length > 100) {
      setValidationError("Validation Error: Filename exceeds maximum length limit of 100 characters.");
      return;
    }

    // Context D: Unsupported file format
    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    const SUPPORTED_EXTS = ['.wav', '.mp3', '.m4a', '.ogg', '.webm'];
    if (!SUPPORTED_EXTS.includes(extension)) {
      setValidationError(`Validation Error: Unsupported format '${extension}'. Allowed extensions: WAV, MP3, M4A, OGG, WEBM.`);
      return;
    }

    // If passed validation
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setSuccessBanner(`Loaded file "${file.name}" successfully! Ready for transcription.`);
  };

  // 4. Preview Player Actions
  const togglePlayPreview = () => {
    if (!audioPreviewRef.current) return;
    if (playingPreview) {
      audioPreviewRef.current.pause();
      setPlayingPreview(false);
    } else {
      audioPreviewRef.current.play();
      setPlayingPreview(true);
    }
  };

  // 5. Submit pipeline transcription (Upload + Analyze)
  const submitTranscriptionJob = async () => {
    if (!selectedFile) return;

    setValidationError(null);
    setSuccessBanner(null);
    setIsProcessing(true);
    setButtonText("Analyzing...");
    setProgressPct(2);

    setStages({
      upload: 'active',
      stt: 'pending',
      scorer: 'pending',
      feedback: 'pending'
    });

    const BACKEND_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
    let timer1: any = null;
    let timer2: any = null;

    // Smooth simulated progress bar curve matching stages
    const progressInterval = setInterval(() => {
      setProgressPct(prev => {
        if (prev < 15) return prev + 1.5; // upload phrase
        if (prev < 55) return prev + 0.8; // ASR phrase
        if (prev < 80) return prev + 0.5; // scoring index
        if (prev < 97) return prev + 0.2; // AI feedback
        return prev;
      });
    }, 120);

    try {
      // Step A: Upload file to /api/v1/upload
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await fetch(`${BACKEND_BASE}/api/v1/upload`, {
        method: "POST",
        body: formData
      });

      if (!uploadResponse.ok) {
        setStages(prev => ({ ...prev, upload: 'failed' }));
        const errPayload = await uploadResponse.json().catch(() => ({}));
        throw new Error(errPayload.message || errPayload.detail || "Audio upload failure.");
      }

      const uploadData = await uploadResponse.json();
      const fileId = uploadData.file_id;

      // Upload finished, now transcribing
      setStages({
        upload: 'completed',
        stt: 'active',
        scorer: 'pending',
        feedback: 'pending'
      });

      // logical transitions because all steps run concurrently on single analyze call
      timer1 = setTimeout(() => {
        setStages(prev => {
          if (prev.stt === 'active') {
            return { ...prev, stt: 'completed', scorer: 'active' };
          }
          return prev;
        });

        timer2 = setTimeout(() => {
          setStages(prev => {
            if (prev.scorer === 'active') {
              return { ...prev, scorer: 'completed', feedback: 'active' };
            }
            return prev;
          });
        }, 3000);
      }, 5500);

      // Step B: Set loader to Transcribe state and send language
      const analyzeResponse = await fetch(`${BACKEND_BASE}/api/v1/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
          file_id: fileId,
          language: selectedLanguage
        })
      });

      if (!analyzeResponse.ok) {
        setStages(prev => ({
          upload: prev.upload,
          stt: prev.stt === 'active' ? 'failed' : prev.stt,
          scorer: prev.scorer === 'active' ? 'failed' : prev.scorer,
          feedback: prev.feedback === 'active' ? 'failed' : prev.feedback
        }));
        const errPayload = await analyzeResponse.json().catch(() => ({}));
        throw new Error(errPayload.detail || errPayload.message || "ASR transcription failed.");
      }

      const analyzeData = await analyzeResponse.json();
      
      clearInterval(progressInterval);
      clearTimeout(timer1);
      clearTimeout(timer2);
      
      setStages({
        upload: 'completed',
        stt: 'completed',
        scorer: 'completed',
        feedback: 'completed'
      });
      setProgressPct(100);
      setButtonText("Completed");

      // Quick pause to allow checkmarks and 100% to render
      await new Promise(resolve => setTimeout(resolve, 800));

      // Restore normal button state after completion
      setTimeout(() => {
        setButtonText("Upload Audio");
      }, 1500);

      // Step C: Trigger callback with complete payload
      onEvaluationComplete({
        id: analyzeData.id,
        audio_filename: selectedFile.name,
        transcript: analyzeData.transcript,
        language: analyzeData.language,
        duration: analyzeData.duration,
        fluency_score: analyzeData.fluency_score,
        clarity_score: analyzeData.clarity_score,
        vocabulary_score: analyzeData.vocabulary_score,
        confidence_score: analyzeData.confidence_score,
        overall_score: analyzeData.overall_score,
        performance_category: analyzeData.performance_category,
        strengths: analyzeData.strengths,
        improvements: analyzeData.improvements,
        suggestions: analyzeData.suggestions,
        summary: analyzeData.summary
      });

    } catch (err: any) {
      clearInterval(progressInterval);
      clearTimeout(timer1);
      clearTimeout(timer2);
      console.error("Pipeline processing error:", err);
      setValidationError(err.message || "An unexpected error occurred during audio processing.");
      setButtonText("Upload Audio");
    } finally {
      setIsProcessing(false);
    }
  };

  const getFriendlySize = (bytes: number) => {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    return `${Math.round(bytes / 1024)} KB`;
  };

  const renderStageIndicator = (status: 'pending' | 'active' | 'completed' | 'failed') => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={18} style={{ color: 'var(--secondary)', flexShrink: 0 }} />;
      case 'active':
        return <Loader2 size={18} className="spin" style={{ color: 'var(--primary)', flexShrink: 0 }} />;
      case 'failed':
        return <AlertCircle size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />;
      default:
        return (
          <div style={{ 
            width: '18px', 
            height: '18px', 
            borderRadius: '50%', 
            border: '2px solid rgba(255,255,255,0.15)', 
            background: 'transparent',
            flexShrink: 0
          }} />
        );
    }
  };

  const getStageTextColor = (status: 'pending' | 'active' | 'completed' | 'failed') => {
    if (status === 'completed') return '#E5E7EB';
    if (status === 'active') return '#FFFFFF';
    if (status === 'failed') return 'var(--accent)';
    return 'var(--text-light)';
  };

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      
      {/* Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
          Evaluate Your Speech
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Record audio from your browser microphone or drop voice files to parse automatic speech transcripts.
        </p>
      </div>

      {/* Mode selectors */}
      <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '6px', borderRadius: '12px', border: '1px solid var(--color-border)', marginBottom: '2rem', maxWidth: '360px', margin: '0 auto 2.5rem auto' }}>
        <button
          className={`ss-btn ${activeTab === 'record' ? 'ss-btn-secondary' : ''}`}
          onClick={() => { setActiveTab('record'); setValidationError(null); setSuccessBanner(null); }}
          disabled={isRecording}
          style={{ flex: 1, padding: '10px 0', border: 0, opacity: isRecording ? 0.5 : 1, background: activeTab === 'record' ? 'rgba(255,255,255,0.06)' : 'transparent' }}
        >
          <Mic size={14} style={{ marginRight: '6px' }} /> Record Voice
        </button>
        <button
          className={`ss-btn ${activeTab === 'upload' ? 'ss-btn-secondary' : ''}`}
          onClick={() => { setActiveTab('upload'); setValidationError(null); setSuccessBanner(null); }}
          disabled={isRecording}
          style={{ flex: 1, padding: '10px 0', border: 0, opacity: isRecording ? 0.5 : 1, background: activeTab === 'upload' ? 'rgba(255,255,255,0.06)' : 'transparent' }}
        >
          <Upload size={14} style={{ marginRight: '6px' }} /> Upload Audio
        </button>
      </div>

      {/* WORKSPACE AREA CARD */}
      <div className="card shadow-md" style={{ padding: '2.5rem 2rem', marginBottom: '2rem' }}>
        
        {/* TABS 1: RECORD LIVE */}
        {activeTab === 'record' && (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{ 
              width: '96px', 
              height: '96px', 
              borderRadius: '50%', 
              background: isRecording ? 'rgba(239, 68, 68, 0.1)' : 'rgba(99, 102, 241, 0.05)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: isRecording ? 'var(--color-danger)' : 'var(--color-primary)', 
              margin: '0 auto 1.5rem auto',
              border: isRecording ? '2px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(99, 102, 241, 0.2)',
              position: 'relative'
            }}>
              {isRecording && (
                <div style={{
                  position: 'absolute',
                  top: '-4px', left: '-4px', right: '-4px', bottom: '-4px',
                  borderRadius: '50%',
                  border: '2px solid var(--color-danger)',
                  animation: 'shimmer 2s infinite linear'
                }}></div>
              )}
              <Mic size={40} className={isRecording ? 'pulse' : ''} />
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
              {isRecording ? "Capturing Speech Audio..." : "Voice Capture Hub"}
            </h3>
            
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '2rem', maxWidth: '420px', margin: '0 auto 2rem auto' }}>
              {isRecording ? "Click stop when complete to generate a preview scorecard." : "Click below to request browser microphone authorization."}
            </p>

            {isRecording && (
              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: '#f59e0b', fontFamily: 'monospace' }}>
                  {formatTimer(recordTime)}
                </span>
                
                {/* Micro-animation bars */}
                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', alignItems: 'center', height: '24px', marginTop: '1rem' }}>
                  <div style={{ width: '4px', height: '12px', background: 'var(--color-danger)', borderRadius: '2px', animation: 'shimmer 1.2s infinite ease-in-out' }}></div>
                  <div style={{ width: '4px', height: '18px', background: 'var(--color-danger)', borderRadius: '2px', animation: 'shimmer 0.8s infinite ease-in-out' }}></div>
                  <div style={{ width: '4px', height: '8px', background: 'var(--color-danger)', borderRadius: '2px', animation: 'shimmer 1.5s infinite ease-in-out' }}></div>
                  <div style={{ width: '4px', height: '22px', background: 'var(--color-danger)', borderRadius: '2px', animation: 'shimmer 1s infinite ease-in-out' }}></div>
                  <div style={{ width: '4px', height: '14px', background: 'var(--color-danger)', borderRadius: '2px', animation: 'shimmer 1.1s infinite ease-in-out' }}></div>
                </div>
              </div>
            )}

            <button
              onClick={isRecording ? stopMicrophoneRecording : startMicrophoneRecording}
              className={`ss-btn ${isRecording ? 'ss-btn-danger' : 'ss-btn-primary'}`}
              style={{ padding: '12px 28px' }}
            >
              {isRecording ? (
                <><Square size={14} style={{ marginRight: '8px' }} /> Stop Recording</>
              ) : (
                <><Mic size={14} style={{ marginRight: '8px' }} /> Start Recording</>
              )}
            </button>
          </div>
        )}

        {/* TABS 2: UPLOAD AUDIO */}
        {activeTab === 'upload' && (
          <div>
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              style={{
                border: '2px dashed var(--color-border)',
                borderRadius: '16px',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                background: 'rgba(255, 255, 255, 0.005)',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease'
              }}
              onClick={() => document.getElementById('file-picker-elem')?.click()}
            >
              <input 
                id="file-elem"
                type="file" 
                accept=".wav,.mp3,.m4a,.ogg,.webm" 
                onChange={handleInputChange} 
                style={{ display: 'none' }} 
              />
              <input 
                id="file-picker-elem"
                type="file" 
                accept=".wav,.mp3,.m4a,.ogg,.webm" 
                onChange={handleInputChange} 
                style={{ display: 'none' }} 
              />
              
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.05)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Upload size={24} />
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
                Drag and drop your audio file
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                or click to browse local files (Max 20MB)
              </p>

              <div style={{ display: 'inline-block', fontSize: '0.75rem', color: 'var(--color-text-light)', background: 'rgba(255,255,255,0.02)', padding: '4px 12px', borderRadius: '100px', border: '1px solid var(--color-border)' }}>
                Supported Formats: WAV, MP3, M4A, OGG, WEBM
              </div>
            </div>
          </div>
        )}

        {/* ERROR DISPLAYS */}
        {validationError && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.06)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            color: '#FCA5A5',
            fontSize: '0.875rem',
            marginTop: '1.5rem',
            textAlign: 'left'
          }}>
            <AlertCircle size={18} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
            <div>{validationError}</div>
          </div>
        )}

        {/* SUCCESS DISPLAYS */}
        {successBanner && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.06)',
            border: '1px solid rgba(16, 185, 129, 0.15)',
            color: '#A7F3D0',
            fontSize: '0.875rem',
            marginTop: '1.5rem',
            textAlign: 'left'
          }}>
            <CheckCircle size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
            <div>{successBanner}</div>
          </div>
        )}

        {/* AUDIO PREVIEW AREA */}
        {selectedFile && previewUrl && (
          <div style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-secondary)' }}>
                <FileAudio size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'var(--color-text-primary)', fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedFile.name}
                </div>
                <div style={{ color: 'var(--color-text-light)', fontSize: '0.75rem' }}>
                  {getFriendlySize(selectedFile.size)} • Audio preview loaded
                </div>
              </div>
              <button 
                className="ss-btn ss-btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
              >
                Clear
              </button>
            </div>

            {/* Real Audio Player element */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(0,0,0,0.1)', padding: '10px 14px', borderRadius: '8px' }}>
              <button 
                onClick={togglePlayPreview}
                style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'var(--color-primary)', border: 0, color: '#FFFFFF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                }}
                aria-label={playingPreview ? "Pause preview" : "Play preview"}
              >
                {playingPreview ? <Square size={12} fill="#FFFFFF" /> : <Play size={14} fill="#FFFFFF" style={{ marginLeft: '2px' }} />}
              </button>
              
              <div style={{ flex: 1 }}>
                <audio 
                  ref={audioPreviewRef}
                  src={previewUrl}
                  onEnded={() => setPlayingPreview(false)}
                  onPause={() => setPlayingPreview(false)}
                  onPlay={() => setPlayingPreview(true)}
                  controls
                  style={{ width: '100%', height: '32px', background: 'transparent' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* LANGUAGE SELECTOR */}
        {selectedFile && (
          <div style={{ marginTop: '2rem', textAlign: 'left', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
            <label htmlFor="lang-select" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 650, color: 'var(--color-text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Forced Speech Language (Optional)
            </label>
            <div style={{ position: 'relative' }}>
              <select
                id="lang-select"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--color-border)',
                  color: '#FFFFFF',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                  WebkitAppearance: 'none'
                }}
              >
                <option value="auto" style={{ background: '#0E121E', color: '#FFF' }}>Auto Detect (Default)</option>
                <option value="english" style={{ background: '#0E121E', color: '#FFF' }}>English</option>
                <option value="hindi" style={{ background: '#0E121E', color: '#FFF' }}>Hindi</option>
                <option value="telugu" style={{ background: '#0E121E', color: '#FFF' }}>Telugu</option>
                <option value="tamil" style={{ background: '#0E121E', color: '#FFF' }}>Tamil</option>
                <option value="kannada" style={{ background: '#0E121E', color: '#FFF' }}>Kannada</option>
              </select>
              <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--color-text-light)', fontSize: '0.7rem' }}>
                ▼
              </div>
            </div>
          </div>
        )}

      </div>

      {/* TRANSCRIBE SPEECH TRIGGER */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
        <button 
          onClick={submitTranscriptionJob}
          className="ss-btn ss-btn-primary" 
          disabled={!selectedFile || isProcessing}
          style={{ 
            padding: '14px 36px', 
            opacity: (!selectedFile || isProcessing) ? 0.5 : 1, 
            cursor: (!selectedFile || isProcessing) ? 'not-allowed' : 'pointer', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px',
            minWidth: '180px',
            justifyContent: 'center',
            transition: 'all 0.2s ease'
          }}
        >
          {buttonText === "Analyzing..." ? (
            <><Loader2 size={16} className="spin" /> Analyzing...</>
          ) : buttonText === "Completed" ? (
            <><CheckCircle size={16} /> Completed</>
          ) : (
            <><Sparkles size={16} /> Upload Audio</>
          )}
        </button>
      </div>

      {/* LOADING PLACEHOLDER MODAL OVERLAY */}
      {isProcessing && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(11, 14, 23, 0.9)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <style>{`
            @keyframes pulse-scale {
              0% { transform: scale(1); opacity: 0.95; }
              50% { transform: scale(1.03); opacity: 1; }
              100% { transform: scale(1); opacity: 0.95; }
            }
            .pulse-step {
              animation: pulse-scale 1.8s infinite ease-in-out;
            }
            @keyframes check-reveal {
              0% { transform: scale(0); opacity: 0; }
              50% { transform: scale(1.2) rotate(10deg); opacity: 1; }
              100% { transform: scale(1) rotate(0); opacity: 1; }
            }
            .check-animation {
              animation: check-reveal 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            }
            @keyframes progress-shimmer {
              0% { background-position: -200px 0; }
              100% { background-position: 200px 0; }
            }
            .shimmer-bar {
              background: linear-gradient(90deg, var(--color-primary), var(--color-secondary), var(--color-primary));
              background-size: 200px 100%;
              animation: progress-shimmer 2.2s infinite linear;
              transition: width 0.3s ease-out;
            }
          `}</style>
          
          <div className="card-panel shadow-lg" style={{ maxWidth: '440px', width: '90%', padding: '2.5rem 2rem', background: '#0E121E', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' }}>
            
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <div style={{ position: 'relative', width: '48px', height: '48px', margin: '0 auto 1rem auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', animation: 'pulse-scale 1.5s infinite ease-in-out' }} />
                <Loader2 size={30} className="spin" style={{ color: 'var(--color-primary)' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.25rem', letterSpacing: '-0.3px' }}>
                Speech Analysis Pipeline
              </h3>
              <p style={{ color: 'var(--color-text-light)', fontSize: '0.8rem' }}>
                Evaluating voice sample via Whisper & coaching heuristics
              </p>
            </div>

            {/* Dynamic Progress Bar with percentage */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', fontWeight: 650, color: 'var(--color-text-light)', marginBottom: '8px' }}>
                <span>Engine Execution Progress</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{Math.round(progressPct)}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                <div 
                  className="shimmer-bar"
                  style={{ 
                    width: `${progressPct}%`, 
                    height: '100%', 
                    borderRadius: '4px'
                  }} 
                />
              </div>
            </div>

            {/* Stages indicator dashboard */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Step 1: Uploading Audio */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: stages.upload === 'active' ? 'rgba(255,255,255,0.02)' : 'transparent',
                border: stages.upload === 'active' ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
                transition: 'all 0.3s ease'
              }} className={stages.upload === 'active' ? 'pulse-step' : ''}>
                <div className={stages.upload === 'completed' ? 'check-animation' : ''}>
                  {renderStageIndicator(stages.upload)}
                </div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: getStageTextColor(stages.upload) }}>
                    Uploading Audio File
                  </span>
                  <p style={{ fontSize: '0.725rem', color: 'var(--color-text-light)', margin: 0 }}>
                    Storing sound byte parameters into secure cache
                  </p>
                </div>
              </div>

              {/* Step 2: Speech-to-Text */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: stages.stt === 'active' ? 'rgba(255,255,255,0.02)' : 'transparent',
                border: stages.stt === 'active' ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
                transition: 'all 0.3s ease'
              }} className={stages.stt === 'active' ? 'pulse-step' : ''}>
                <div className={stages.stt === 'completed' ? 'check-animation' : ''}>
                  {renderStageIndicator(stages.stt)}
                </div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: getStageTextColor(stages.stt) }}>
                    Speech-to-Text (ASR)
                  </span>
                  <p style={{ fontSize: '0.725rem', color: 'var(--color-text-light)', margin: 0 }}>
                    Decoding phonetic constructs with Whisper model
                  </p>
                </div>
              </div>

              {/* Step 3: Communication Evaluation */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: stages.scorer === 'active' ? 'rgba(255,255,255,0.02)' : 'transparent',
                border: stages.scorer === 'active' ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
                transition: 'all 0.3s ease'
              }} className={stages.scorer === 'active' ? 'pulse-step' : ''}>
                <div className={stages.scorer === 'completed' ? 'check-animation' : ''}>
                  {renderStageIndicator(stages.scorer)}
                </div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: getStageTextColor(stages.scorer) }}>
                    Communication Assessment
                  </span>
                  <p style={{ fontSize: '0.725rem', color: 'var(--color-text-light)', margin: 0 }}>
                    Calculating clarity, fluency, and pacing statistics
                  </p>
                </div>
              </div>

              {/* Step 4: AI Feedback */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: stages.feedback === 'active' ? 'rgba(255,255,255,0.02)' : 'transparent',
                border: stages.feedback === 'active' ? '1px solid rgba(255,255,255,0.04)' : '1px solid transparent',
                transition: 'all 0.3s ease'
              }} className={stages.feedback === 'active' ? 'pulse-step' : ''}>
                <div className={stages.feedback === 'completed' ? 'check-animation' : ''}>
                  {renderStageIndicator(stages.feedback)}
                </div>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: getStageTextColor(stages.feedback) }}>
                    AI Coaching Review
                  </span>
                  <p style={{ fontSize: '0.725rem', color: 'var(--color-text-light)', margin: 0 }}>
                    Generating qualitative coaching remarks via Gemini AI
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
export default SpeechEvaluation;
