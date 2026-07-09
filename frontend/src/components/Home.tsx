import React from 'react';
import { Sparkles, Mic, FileText, BarChart3, TrendingUp, ShieldCheck, HelpCircle, ArrowRight, Zap, Target } from 'lucide-react';

interface HomeProps {
  onStart: () => void;
}

export const Home: React.FC<HomeProps> = ({ onStart }) => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section" style={{ padding: '80px 24px', textAlign: 'center', position: 'relative' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '100px', marginBottom: '24px', fontSize: '0.875rem', fontWeight: 500, color: '#A5B4FC' }}>
            <Sparkles size={14} className="text-primary" />
            Empowering Spoken Communication with AI
          </div>
          <h1 className="title-gradient" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', lineHeight: 1.1, marginBottom: '24px', fontWeight: 800 }}>
            Master the Art of Spoken Communication
          </h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--text-muted)', marginBottom: '40px', maxWidth: '650px', margin: '0 auto 40px auto' }}>
            SpeakSense AI acts as your personal speech coach. Analyze fluency, clarity, vocabulary, and confidence to unlock clear, executive-ready communication.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="ss-btn ss-btn-primary" onClick={onStart}>
              Start Free Evaluation <ArrowRight size={16} />
            </button>
            <a href="#how-it-works" className="ss-btn ss-btn-secondary">
              See How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Project Overview */}
      <section id="overview" style={{ padding: '60px 24px', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px', alignItems: 'center' }} className="grid-md-2">
            <div>
              <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>What is SpeakSense AI?</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                SpeakSense AI is designed to help professionals, candidates, and public speakers improve their oral expression. By recording your voice or uploading audio files, our system transcribes your words and uses specialized speech analysis logic combined with Large Language Models to deliver constructive communication advice.
              </p>
              <div style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--primary-glow)', padding: '6px', borderRadius: '6px', color: 'var(--primary)', marginTop: '2px' }}>
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: '#FFFFFF' }}>Privacy-First</strong>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Audio data is processed and deleted immediately post-session.</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'var(--primary-glow)', padding: '6px', borderRadius: '6px', color: 'var(--primary)', marginTop: '2px' }}>
                    <Zap size={16} />
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: '#FFFFFF' }}>Immediate Analysis</strong>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Get clarity reviews to practice before key meetings or interviews.</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: 'rgba(99, 102, 241, 0.03)' }}>
              <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '15px' }}>
                <h3 style={{ fontSize: '1.25rem', color: '#FFFFFF', marginBottom: '4px' }}>Sample Metrics Dashboard</h3>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>Specimen preview of calculated speech coefficients</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.875rem' }}>
                    <span>Communication Clarity</span>
                    <strong style={{ color: 'var(--primary)' }}>92%</strong>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '92%', height: '100%', background: 'var(--primary)' }}></div>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.875rem' }}>
                    <span>Speaking Confidence</span>
                    <strong style={{ color: 'var(--secondary)' }}>85%</strong>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '85%', height: '100%', background: 'var(--secondary)' }}></div>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.875rem' }}>
                    <span>Fluency Index</span>
                    <strong style={{ color: '#F59E0B' }}>78%</strong>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '78%', height: '100%', background: '#F59E0B' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.25rem', marginBottom: '16px' }}>Key Evaluation Features</h2>
            <p style={{ color: 'var(--text-muted)' }}>Everything you need to analyze and improve your public speaking performance.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '16px', background: 'rgba(99, 102, 241, 0.1)' }}>
                <Mic size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Speech Capture</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Record your voice directly inside the application or upload raw audio files (WAV, M4A, OGG) up to 20MB.
              </p>
            </div>
            
            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)', marginBottom: '16px', background: 'rgba(16, 185, 129, 0.1)' }}>
                <FileText size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Speech-to-Text</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Our integrated voice pipeline converts your audio file into a clean, time-stamped transcription dynamically.
              </p>
            </div>

            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', marginBottom: '16px', background: 'rgba(244, 63, 94, 0.1)' }}>
                <BarChart3 size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Objective Evaluation Logic</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Algorithmic calculations for fluency, communication clarity, vocabulary usage, and speaking confidence.
              </p>
            </div>

            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '16px', background: 'rgba(99, 102, 241, 0.1)' }}>
                <Sparkles size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Generative AI Feedback</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Automatically generates strengths lists, core improvement checkpoints, suggestions, and supportive summaries.
              </p>
            </div>

            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)', marginBottom: '16px', background: 'rgba(16, 185, 129, 0.1)' }}>
                <TrendingUp size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Progress Tracking</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Save previous evaluations in local history logs to compare scores over time and monitor your speech improvement.
              </p>
            </div>

            <div className="card-panel hover-lift">
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', marginBottom: '16px', background: 'rgba(244, 63, 94, 0.1)' }}>
                <Target size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Downloadable Reports</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Generates a clean PDF formatting of transcripts, individual performance scores, and custom AI feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: '60px 24px', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.25rem', marginBottom: '16px' }}>How It Works</h2>
            <p style={{ color: 'var(--text-muted)' }}>Three simple steps to analyze your public speaking delivery.</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: '4.5rem', fontWeight: 800, color: 'rgba(99, 102, 241, 0.08)', position: 'absolute', top: '-35px', left: '-5px', zIndex: 1, fontFamily: 'var(--font-title)' }}>01</div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>1</span>
                  Record or Upload
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                  Speak directly into your browser or upload an audio file. Max file size upload limit is 20MB.
                </p>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: '4.5rem', fontWeight: 800, color: 'rgba(16, 185, 129, 0.08)', position: 'absolute', top: '-35px', left: '-5px', zIndex: 1, fontFamily: 'var(--font-title)' }}>02</div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--secondary)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>2</span>
                  Speech Evaluation
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                  The application converts speech to text and runs algorithms to evaluate fluency, clarity, vocabulary, and confidence metrics.
                </p>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ fontSize: '4.5rem', fontWeight: 800, color: 'rgba(244, 63, 94, 0.08)', position: 'absolute', top: '-35px', left: '-5px', zIndex: 1, fontFamily: 'var(--font-title)' }}>03</div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--accent)', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>3</span>
                  Review & Grow
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                  Read custom AI feedback logs, download your PDF report card, and track your scores logs on the History page.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose SpeakSense AI */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.25rem', marginBottom: '24px' }}>Factual Engine Performance</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '40px', lineHeight: 1.7 }}>
            SpeakSense AI delivers objective speech diagnostics and qualitative coaching metrics. Our processing is built on local calculations and API requests, providing clear, reproducible analysis for presentation and career preparation without requiring subscription plans.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '60px' }}>
            <div className="card-panel" style={{ padding: '20px' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', display: 'block', fontFamily: 'var(--font-title)', marginBottom: '4px' }}>Local</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Audio Transcription Engine</span>
            </div>
            <div className="card-panel" style={{ padding: '20px' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--secondary)', display: 'block', fontFamily: 'var(--font-title)', marginBottom: '4px' }}>15s Max</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Average Pipeline Execution</span>
            </div>
            <div className="card-panel" style={{ padding: '20px' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: '#F59E0B', display: 'block', fontFamily: 'var(--font-title)', marginBottom: '4px' }}>4 Core</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Speech Scoring Pillars</span>
            </div>
          </div>

          <h3 style={{ fontSize: '1.75rem', marginBottom: '24px', color: '#FFFFFF' }}>Technical Architecture & Stack</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            <div className="card-panel" style={{ textAlign: 'left', padding: '20px' }}>
              <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '8px' }}>Speech-to-Text (ASR)</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Powered by the Hugging Face Whisper-base transformer model for robust transcription and language identification.
              </span>
            </div>
            <div className="card-panel" style={{ textAlign: 'left', padding: '20px' }}>
              <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '8px' }}>Coaching Feedback</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Integrated with Google Gemini 1.5 Flash via REST endpoints to generate qualitative suggestions and coaching summaries.
              </span>
            </div>
            <div className="card-panel" style={{ textAlign: 'left', padding: '20px' }}>
              <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '8px' }}>Scoring Algorithms</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Deterministic Python formulas utilizing Librosa and Numpy to calculate sentence structure clarity, fluency WPM, filler word count, and silence durations.
              </span>
            </div>
            <div className="card-panel" style={{ textAlign: 'left', padding: '20px' }}>
              <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '8px' }}>Persistent Database</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                SQLite backend utilizing SQLAlchemy ORM to manage evaluation histories, dynamic query tracking, and reports.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '80px 24px', position: 'relative' }}>
        <div className="card-panel" style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', padding: '60px 40px', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(16, 185, 129, 0.03) 100%)', borderColor: 'rgba(99, 102, 241, 0.2)' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Ready to Improve Your Speech Performance?</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', maxWidth: '600px', margin: '0 auto 32px auto' }}>
            Try a quick 30-second speech evaluation and check your fluency score immediately. No signup required.
          </p>
          <button className="ss-btn ss-btn-primary" onClick={onStart}>
            Start Free Evaluation <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" style={{ padding: '80px 24px', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 style={{ fontSize: '2.25rem', marginBottom: '16px' }}>Frequently Asked Questions</h2>
            <p style={{ color: 'var(--text-muted)' }}>Common inquiries regarding evaluation limits and AI capabilities.</p>
          </div>
          
          <div style={{ display: 'grid', gap: '20px' }}>
            <div className="card-panel" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <HelpCircle size={16} className="text-primary" style={{ color: 'var(--primary)' }} />
                What specific speech parameters are analyzed?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', paddingLeft: '26px' }}>
                The evaluation engine calculates scores for Fluency (words spoken per minute), Clarity (sentence structures), Vocabulary Usage (diversity of words used), and Speaking Confidence (hesitation and filler word metrics).
              </p>
            </div>

            <div className="card-panel" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <HelpCircle size={16} className="text-primary" style={{ color: 'var(--primary)' }} />
                Does SpeakSense AI save my voice files permanently?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', paddingLeft: '26px' }}>
                No. All recorded and uploaded audio segments are processed to generate text transcripts and deleted from the temporary storage folders immediately. We only save numeric scores and text transcripts in history logs.
              </p>
            </div>

            <div className="card-panel" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <HelpCircle size={16} className="text-primary" style={{ color: 'var(--primary)' }} />
                What are the supported audio file formats?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', paddingLeft: '26px' }}>
                We support WAV, M4A, and OGG formats with a maximum file size upload limit of 20MB.
              </p>
            </div>

            <div className="card-panel" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <HelpCircle size={16} className="text-primary" style={{ color: 'var(--primary)' }} />
                How does AI feedback work?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', paddingLeft: '26px' }}>
                Once our engine calculates your objective criteria scores, the transcript list is sent to a localized Generative model to synthesize strengths summaries, identify improvement areas, and suggest action tips.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
