import { FileQuestion, ArrowRight } from 'lucide-react';

interface NotFoundProps {
  onGoHome: () => void;
}

export function NotFound({ onGoHome }: NotFoundProps) {
  return (
    <div className="container" style={{ maxWidth: '600px', margin: '10vh auto', padding: '2rem 1.5rem', textAlign: 'center' }}>
      <div className="card shadow-lg" style={{ padding: '4rem 2rem', position: 'relative' }}>
        
        {/* Decorative subtle stripe */}
        <div style={{
          position: 'absolute',
          top: '-2px', left: '10%', right: '10%', height: '4px',
          background: 'linear-gradient(90deg, transparent, var(--color-danger), transparent)',
          opacity: 0.8
        }}></div>

        <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', marginBottom: '1.5rem' }}>
          <FileQuestion size={44} />
        </div>

        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--color-text-primary)' }}>
          404 Error
        </h1>
        
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Route Page Not Found
        </h3>

        <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '2.5rem', lineHeight: 1.5 }}>
          The section or URL pointer you are trying to reach does not exist or has been deferred to future development iterations.
        </p>

        <button 
          className="ss-btn ss-btn-primary" 
          onClick={onGoHome}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', margin: '0 auto' }}
        >
          Return to Dashboard
          <ArrowRight size={16} />
        </button>

      </div>
    </div>
  );
}
export default NotFound;
