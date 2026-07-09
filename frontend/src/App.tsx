import { useState } from 'react';
import './App.css';
import { Home } from './components/Home';
import { SpeechEvaluation } from './components/SpeechEvaluation';
import { Results } from './components/Results';
import { EvaluationHistory } from './components/EvaluationHistory';
import { NotFound } from './components/NotFound';
import { Footer } from './components/Footer';
import { Sparkles, Mic, History, BarChart3, Menu, X, ArrowRight } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'evaluate' | 'results' | 'history' | 'not-found'>('home');
  const [activeResult, setActiveResult] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Social link parameters for Footer
  const footerConfigs = {
    githubUrl: "https://github.com/SpeakSenseAI",
    linkedinUrl: "https://linkedin.com/company/speaksenseai",
    emailAddress: "evaluations@speaksense.ai",
    copyrightText: "© 2026 SpeakSense AI. All rights reserved. Portfolio built under SmartBridge SkillWallet guidelines."
  };

  // Callback when evaluation finishes
  const handleEvaluationComplete = (resultPayload: any) => {
    setActiveResult(resultPayload);
    setActiveTab('results');
  };

  // Direct page transition helper
  const navigateToTab = (tab: 'home' | 'evaluate' | 'results' | 'history' | 'not-found') => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      
      {/* Premium Sticky Navigation Bar */}
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        background: 'rgba(11, 14, 23, 0.9)', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)', 
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(20px)', 
        WebkitBackdropFilter: 'blur(20px)', 
        padding: '14px 24px' 
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* Logo */}
          <div 
            onClick={() => navigateToTab('home')} 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          >
            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', boxShadow: '0 4px 10px var(--primary-glow)' }}>
              <Sparkles size={16} />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-title)', letterSpacing: '-0.5px' }}>
              Speak<span style={{ color: 'var(--primary)' }}>Sense</span>
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav style={{ display: 'flex', gap: '12px', alignItems: 'center' }} className="desktop-nav">
            <button 
              onClick={() => navigateToTab('home')}
              style={{
                background: activeTab === 'home' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'home' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === 'home' ? '#FFFFFF' : '#9CA3AF',
                padding: '8px 16px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'home') {
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'home') {
                  e.currentTarget.style.color = '#9CA3AF';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              Home
            </button>
            <button 
              onClick={() => navigateToTab('evaluate')}
              style={{
                background: activeTab === 'evaluate' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'evaluate' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === 'evaluate' ? '#FFFFFF' : '#9CA3AF',
                padding: '8px 16px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'evaluate') {
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'evaluate') {
                  e.currentTarget.style.color = '#9CA3AF';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <Mic size={14} /> Evaluation Hub
            </button>
            <button 
              onClick={() => navigateToTab('results')}
              style={{
                background: activeTab === 'results' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'results' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === 'results' ? '#FFFFFF' : '#9CA3AF',
                padding: '8px 16px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'results') {
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'results') {
                  e.currentTarget.style.color = '#9CA3AF';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <BarChart3 size={14} /> Scores
            </button>
            <button 
              onClick={() => navigateToTab('history')}
              style={{
                background: activeTab === 'history' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'history' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === 'history' ? '#FFFFFF' : '#9CA3AF',
                padding: '8px 16px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s ease',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'history') {
                  e.currentTarget.style.color = '#FFFFFF';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'history') {
                  e.currentTarget.style.color = '#9CA3AF';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <History size={14} /> History
            </button>
          </nav>

          {/* CTA header button */}
          <div className="desktop-nav">
            <button 
              className="ss-btn ss-btn-primary" 
              onClick={() => navigateToTab('evaluate')}
              style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: 600 }}
            >
              Start Free Coach <ArrowRight size={14} />
            </button>
          </div>

          {/* Mobile Hamburguer Toggle */}
          <button 
            className="mobile-toggle ss-btn ss-btn-secondary" 
            onClick={() => setMobileMenuOpen(prev => !prev)}
            style={{ display: 'none', padding: '8px', zIndex: 110 }}
            aria-label="Toggle menu Navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div style={{ position: 'fixed', top: '70px', left: 0, right: 0, background: '#0B0E17', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', padding: '20px', zIndex: 90, display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)' }}>
            <button 
              onClick={() => navigateToTab('home')}
              style={{ 
                justifyContent: 'flex-start',
                background: activeTab === 'home' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'home' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                color: activeTab === 'home' ? '#FFFFFF' : '#9CA3AF',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              Home
            </button>
            <button 
              onClick={() => navigateToTab('evaluate')}
              style={{ 
                justifyContent: 'flex-start',
                background: activeTab === 'evaluate' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'evaluate' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                color: activeTab === 'evaluate' ? '#FFFFFF' : '#9CA3AF',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Mic size={14} /> Speech Evaluation
            </button>
            <button 
              onClick={() => navigateToTab('results')}
              style={{ 
                justifyContent: 'flex-start',
                background: activeTab === 'results' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'results' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                color: activeTab === 'results' ? '#FFFFFF' : '#9CA3AF',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <BarChart3 size={14} /> Results Scorecard
            </button>
            <button 
              onClick={() => navigateToTab('history')}
              style={{ 
                justifyContent: 'flex-start',
                background: activeTab === 'history' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                border: activeTab === 'history' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                color: activeTab === 'history' ? '#FFFFFF' : '#9CA3AF',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <History size={14} /> Evaluation History
            </button>
          </div>
        )}
      </header>

      {/* Main Content Panels switcher */}
      <main style={{ flex: 1, position: 'relative' }}>
        {activeTab === 'home' && <Home onStart={() => navigateToTab('evaluate')} />}
        {activeTab === 'evaluate' && <SpeechEvaluation onEvaluationComplete={handleEvaluationComplete} />}
        {activeTab === 'results' && <Results result={activeResult} onNavigateToEvaluation={() => navigateToTab('evaluate')} />}
        {activeTab === 'history' && <EvaluationHistory onViewReport={(res) => { setActiveResult(res); setActiveTab('results'); }} onNavigateToEvaluation={() => navigateToTab('evaluate')} />}
        {activeTab === 'not-found' && <NotFound onGoHome={() => navigateToTab('home')} />}
      </main>

      {/* FOOTER */}
      <Footer 
        githubUrl={footerConfigs.githubUrl}
        linkedinUrl={footerConfigs.linkedinUrl}
        emailAddress={footerConfigs.emailAddress}
        copyrightText={footerConfigs.copyrightText}
      />

      <style>{`
        /* Responsiveness styles */
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
