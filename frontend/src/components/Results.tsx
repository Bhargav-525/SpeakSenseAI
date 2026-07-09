import { useState } from 'react';
import { BarChart3, AppWindow, ArrowRight, FileText, Download, Award, Shield, CheckCircle2, TrendingUp, Lightbulb, AlertTriangle, Copy, Check } from 'lucide-react';

interface ResultsProps {
  result: any;
  onNavigateToEvaluation: () => void;
}

export function Results({ result, onNavigateToEvaluation }: ResultsProps) {
  const [copied, setCopied] = useState(false);

  // Empty State: if no results exist yet
  if (!result) {
    return (
      <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div className="card shadow-lg" style={{ textAlign: 'center', padding: '3.5rem 2rem', position: 'relative' }}>
          
          <div style={{
            position: 'absolute',
            top: '-2px', left: '5%', right: '5%', height: '4px',
            background: 'linear-gradient(90deg, transparent, var(--color-secondary), transparent)',
            opacity: 0.8
          }}></div>

          <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-secondary)', marginBottom: '1.5rem' }}>
            <BarChart3 size={40} />
          </div>

          <h1 style={{ fontSize: '2.25rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-text-primary)' }}>
            Speech Analysis Scorecard
          </h1>
          
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2.5rem auto', lineHeight: 1.6 }}>
            Explore a detailed view of your speech performance metrics, including fluency, confidence, vocabulary diversity, and sentence clarity.
          </p>

          <div style={{
            padding: '3rem 2rem',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px dashed var(--color-border)',
            maxWidth: '600px',
            margin: '0 auto 2.5rem auto'
          }}>
            <AppWindow size={48} style={{ color: 'var(--color-text-secondary)', opacity: 0.3, marginBottom: '1rem' }} />
            <h4 style={{ fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
              No Evaluation Results Available
            </h4>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', maxWidth: '380px', margin: '0 auto', lineHeight: 1.5 }}>
              To view metric scoring dashboards, record your speech or upload an audio file in the Evaluation Hub.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button 
              className="ss-btn ss-btn-primary" 
              onClick={onNavigateToEvaluation}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              Start New Evaluation
              <ArrowRight size={16} />
            </button>
          </div>

        </div>
      </div>
    );
  }

  // Parse result properties matching Backend EvaluationGeminiResponse
  const overall = result.overall_score || 0;
  const fluency = result.fluency_score || 0;
  const clarity = result.clarity_score || 0;
  const vocabulary = result.vocabulary_score || 0;
  const confidence = result.confidence_score || 0;
  const category = result.performance_category || "Needs Improvement";
  const duration = result.duration || 0.0;
  const language = result.language || "English";
  const transcript = result.transcript || "";

  // Qualitative coach feedback (Gemini)
  const strengths = result.strengths || [];
  const improvements = result.improvements || [];
  const suggestions = result.suggestions || [];
  const summary = result.summary || "";

  const isFallbackActive = summary.includes("temporarily unavailable") || !summary;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy transcript", err);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `speech_transcript_${result.id || 'session'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Dynamic colors based on Overall score
  let scoreColor = "var(--color-primary)";
  let scoreGlow = "rgba(99, 102, 241, 0.2)";
  
  if (overall >= 90) {
    scoreColor = "var(--color-secondary)"; // Green
    scoreGlow = "rgba(16, 185, 129, 0.2)";
  } else if (overall >= 75) {
    scoreColor = "var(--color-primary)"; // Purple-Blue
    scoreGlow = "rgba(99, 102, 241, 0.2)";
  } else if (overall >= 60) {
    scoreColor = "var(--color-warning)"; // Yellow
    scoreGlow = "rgba(245, 158, 11, 0.2)";
  } else {
    scoreColor = "var(--color-danger)"; // Red
    scoreGlow = "rgba(239, 68, 68, 0.2)";
  }

  const BACKEND_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

  return (
    <div className="container" style={{ maxWidth: '950px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Speech Analysis Completed
          </span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, margin: '4px 0 0 0', color: 'var(--color-text-primary)' }}>
            Evaluation Scorecard
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', margin: '6px 0 0 0' }}>
            File Analyzed: <strong style={{ color: 'var(--color-text-primary)' }}>{result.audio_filename || "Live Session Recording"}</strong>
          </p>
        </div>
        
        {result.id ? (
          <button 
            className="ss-btn ss-btn-secondary" 
            onClick={() => window.open(`${BACKEND_BASE}/api/v1/report/${result.id}/pdf`, '_blank')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <Download size={14} /> Download PDF Report
          </button>
        ) : (
          <button 
            className="ss-btn ss-btn-secondary" 
            onClick={() => window.print()}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <Download size={14} /> Print Scorebar
          </button>
        )}
      </div>

      {/* FALLBACK WARNING BANNER */}
      {isFallbackActive && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.2)',
          borderRadius: '8px',
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '2rem',
          color: 'var(--color-warning)'
        }}>
          <AlertTriangle size={20} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
            AI feedback is temporarily unavailable. Your communication scores are still available.
          </span>
        </div>
      )}

      {/* DASHBOARD: SCORE & INDIVIDUAL RATINGS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 320px) 1fr', gap: '2rem', marginBottom: '2.5rem' }} className="grid-responsive-results">
        
        {/* Left Card: Circular Overall Score & Interpretative Category */}
        <div className="card shadow-lg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2.5rem', textAlign: 'center', position: 'relative' }}>
          
          <div style={{
            position: 'absolute',
            top: '-2px', left: '10%', right: '10%', height: '4px',
            background: `linear-gradient(90deg, transparent, ${scoreColor}, transparent)`,
            opacity: 0.8
          }}></div>

          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} /> Overall Communication
          </h3>
          
          {/* Radial Wheel */}
          <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <svg width="150" height="150" viewBox="0 0 150 150" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="75" cy="75" r="65" stroke="var(--color-border)" strokeWidth="12" fill="transparent" />
              <circle 
                cx="75" 
                cy="75" 
                r="65" 
                stroke={scoreColor} 
                strokeWidth="12" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 65}
                strokeDashoffset={2 * Math.PI * 65 * (1 - overall / 100)}
                strokeLinecap="round"
                style={{
                  filter: `drop-shadow(0 0 8px ${scoreGlow})`,
                  transition: 'stroke-dashoffset 1s ease-in-out'
                }}
              />
            </svg>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '2.75rem', fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1 }}>
                {overall}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontWeight: 500, marginTop: '2px' }}>
                / 100
              </span>
              <span style={{ fontSize: '0.8rem', color: scoreColor, fontWeight: 700, marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {category}
              </span>
            </div>
          </div>

          {/* Performance Category Highlight Tag */}
          <div style={{
            fontSize: '0.9rem',
            fontWeight: 700,
            color: scoreColor,
            background: `${scoreColor}15`,
            border: `1px solid ${scoreColor}30`,
            padding: '6px 16px',
            borderRadius: '100px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Shield size={14} /> Category: {category}
          </div>

          {/* Score Range Legend Card */}
          <div style={{
            marginTop: '1.5rem',
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            width: '100%',
            textAlign: 'left'
          }}>
            <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-light)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px', textAlign: 'center' }}>
              Performance rating legend
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: category === 'Excellent' ? 'var(--color-secondary)' : '#E5E7EB' }}>
                <span style={{ fontWeight: category === 'Excellent' ? 600 : 400 }}>• Excellent</span>
                <strong>90 - 100</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: category === 'Good' ? 'var(--color-primary)' : '#E5E7EB' }}>
                <span style={{ fontWeight: category === 'Good' ? 600 : 400 }}>• Good</span>
                <strong>75 - 89</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: category === 'Average' ? 'var(--color-warning)' : '#E5E7EB' }}>
                <span style={{ fontWeight: category === 'Average' ? 600 : 400 }}>• Average</span>
                <strong>60 - 74</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: category === 'Needs Improvement' ? 'var(--color-danger)' : '#E5E7EB' }}>
                <span style={{ fontWeight: category === 'Needs Improvement' ? 600 : 400 }}>• Needs Improvement</span>
                <strong>Below 60</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Speed Metrics & Core Dimensions breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Quick Auditing Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            
            <div className="card shadow-sm" style={{ padding: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontWeight: 500 }}>Session Duration</span>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '4px' }}>
                {duration.toFixed(1)} seconds
              </div>
            </div>

            <div className="card shadow-sm" style={{ padding: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontWeight: 500 }}>
                {language.toLowerCase().includes('user selected') ? 'Language' : 'Detected Language'}
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)', marginTop: '4px' }}>
                {language}
              </div>
            </div>

          </div>

          {/* Scorecards Dimension Breakdown bars */}
          <div className="card shadow-sm" style={{ padding: '1.5rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-primary)', margin: '0 0 1.25rem 0' }}>
              Dimension Core Scoring breakdown
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Fluency */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Fluency / Pace Consistency</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{fluency}%</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${fluency}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))', borderRadius: '4px' }}></div>
                </div>
              </div>

              {/* Clarity */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Communication Clarity</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{clarity}%</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${clarity}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))', borderRadius: '4px' }}></div>
                </div>
              </div>

              {/* Vocabulary */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Vocabulary Usage / Richness</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{vocabulary}%</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${vocabulary}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))', borderRadius: '4px' }}></div>
                </div>
              </div>

              {/* Confidence */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>Speaking Confidence</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{confidence}%</strong>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${confidence}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))', borderRadius: '4px' }}></div>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* TRANSCRIPT SECTION - BELOW SCORES */}
      <div className="card shadow-sm" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
              Verbatim Transcript
            </h3>
          </div>
          {transcript && transcript.trim() !== "" && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={handleCopy} 
                className="ss-btn ss-btn-secondary" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.8rem' }}
              >
                {copied ? <Check size={14} style={{ color: 'var(--color-secondary)' }} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button 
                onClick={handleDownload} 
                className="ss-btn ss-btn-secondary" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <Download size={14} />
                Download (.txt)
              </button>
            </div>
          )}
        </div>

        {(!transcript || transcript.trim() === "") ? (
          <div style={{
            padding: '1.5rem',
            color: 'var(--color-danger)',
            background: 'rgba(239, 68, 68, 0.05)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            borderRadius: '8px',
            fontSize: '0.925rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <AlertTriangle size={18} />
            <span>
              Transcription failed or no speech was detected. Please ensure your upload/microphone contains audible, clear English speech and try again.
            </span>
          </div>
        ) : (
          <div style={{
            maxHeight: '260px',
            overflowY: 'auto',
            background: 'rgba(11, 14, 23, 0.4)',
            padding: '1.25rem',
            borderRadius: '8px',
            borderLeft: `4px solid ${scoreColor}`,
            fontSize: '1.05rem',
            lineHeight: 1.7,
            color: 'var(--color-text-primary)',
            whiteSpace: 'pre-wrap',
            margin: 0
          }}>
            {transcript}
          </div>
        )}
      </div>

      {/* OVERALL COACH SUMMARY */}
      {summary && (
        <div className="card shadow-sm" style={{ padding: '2rem', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.03) 0%, rgba(16, 185, 129, 0.03) 100%)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} style={{ color: 'var(--color-primary)' }} /> Coach Summary
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
            {summary}
          </p>
        </div>
      )}

      {/* QUALITATIVE COACH SECTIONS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Strengths */}
        <div className="card shadow-sm" style={{ padding: '1.5rem' }}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
            <CheckCircle2 size={18} style={{ color: 'var(--color-secondary)' }} /> Strengths
          </h4>
          <ul style={{ listStyleType: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {strengths.map((str: string, index: number) => (
              <li key={index} style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--color-secondary)', marginTop: '3px' }}>•</span>
                {str}
              </li>
            ))}
            {strengths.length === 0 && (
              <li style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>No strengths noted.</li>
            )}
          </ul>
        </div>

        {/* Areas for Improvement */}
        <div className="card shadow-sm" style={{ padding: '1.5rem' }}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
            <TrendingUp size={18} style={{ color: 'var(--color-primary)' }} /> Areas for Improvement
          </h4>
          <ul style={{ listStyleType: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {improvements.map((imp: string, index: number) => (
              <li key={index} style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--color-primary)', marginTop: '3px' }}>•</span>
                {imp}
              </li>
            ))}
            {improvements.length === 0 && (
              <li style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>No improvement areas identified.</li>
            )}
          </ul>
        </div>

        {/* Personalized Suggestions */}
        <div className="card shadow-sm" style={{ padding: '1.5rem' }}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
            <Lightbulb size={18} style={{ color: 'var(--color-warning)' }} /> Suggestions
          </h4>
          <ul style={{ listStyleType: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {suggestions.map((sug: string, index: number) => (
              <li key={index} style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--color-warning)', marginTop: '3px' }}>•</span>
                {sug}
              </li>
            ))}
            {suggestions.length === 0 && (
              <li style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>No action items specified.</li>
            )}
          </ul>
        </div>

      </div>

      {/* FOOTER ACTIONS */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
        <button 
          className="ss-btn ss-btn-secondary" 
          onClick={onNavigateToEvaluation}
        >
          Evaluate Another Audio File
        </button>
      </div>

    </div>
  );
}
export default Results;
