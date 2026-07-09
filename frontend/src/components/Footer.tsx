import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';

interface FooterProps {
  githubUrl?: string;
  linkedinUrl?: string;
  emailAddress?: string;
  copyrightText?: string;
}

export const Footer: React.FC<FooterProps> = ({
  githubUrl = "https://github.com",
  linkedinUrl = "https://linkedin.com",
  emailAddress = "support@speaksense.ai",
  copyrightText = "© 2026 SpeakSense AI. All rights reserved."
}) => {
  return (
    <footer style={{ borderTop: '1px solid var(--color-border)', padding: '40px 24px', background: 'rgba(11, 14, 23, 0.8)', marginTop: 'auto' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-title)', letterSpacing: '-0.5px' }}>
              Speak<span style={{ color: 'var(--primary)' }}>Sense</span>
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            AI-powered communication analysis for career excellence.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', transition: 'color var(--transition-fast)' }} aria-label="GitHub Profile" className="hover-text-primary">
            <Github size={20} />
          </a>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', transition: 'color var(--transition-fast)' }} aria-label="LinkedIn Profile" className="hover-text-primary">
            <Linkedin size={20} />
          </a>
          <a href={`mailto:${emailAddress}`} style={{ color: 'var(--text-muted)', transition: 'color var(--transition-fast)' }} aria-label="Email Support" className="hover-text-primary">
            <Mail size={20} />
          </a>
        </div>
      </div>
      <div style={{ maxWidth: '1000px', margin: '20px auto 0 auto', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-light)' }}>
        <span>{copyrightText}</span>
        <span style={{ display: 'flex', gap: '16px' }}>
          <a href="#faq" style={{ color: 'inherit', textDecoration: 'none' }}>FAQs</a>
          <a href="#overview" style={{ color: 'inherit', textDecoration: 'none' }}>Overview</a>
        </span>
      </div>
    </footer>
  );
};
