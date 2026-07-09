import { useState, useEffect } from 'react';
import { 
  History, Search, Trash2, Calendar, Download, ArrowUpRight, 
  ArrowDownRight, Minus, AlertCircle, RefreshCw, Eye, BarChart2 
} from 'lucide-react';

interface EvaluationHistoryProps {
  onViewReport: (result: any) => void;
  onNavigateToEvaluation: () => void;
}

export function EvaluationHistory({ onViewReport, onNavigateToEvaluation }: EvaluationHistoryProps) {
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const BACKEND_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

  // Fetch evaluations on mount
  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${BACKEND_BASE}/api/v1/history`);
      if (!response.ok) {
        throw new Error("Failed to load evaluation history from database.");
      }
      const data = await response.json();
      setEvaluations(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Unable to connect to the SpeakSense history database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Delete handler
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Avoid triggering open card
    if (!window.confirm("Are you sure you want to delete this evaluation permanently?")) {
      return;
    }

    try {
      const response = await fetch(`${BACKEND_BASE}/api/v1/history/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error("Failed to delete record.");
      }
      // Remove from state
      setEvaluations(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "An error occurred during deletion.");
    }
  };

  // Open handler: maps standard nested structure to flat Results Page structure
  const handleOpenReport = (evalItem: any) => {
    const flattenedResult = {
      id: evalItem.id,
      audio_filename: evalItem.audio_filename || `${evalItem.id.substring(0, 8)}_clip.wav`,
      transcript: evalItem.transcript,
      language: evalItem.language || "English",
      duration: evalItem.duration || 0.0,
      overall_score: evalItem.scores?.overall || 0,
      fluency_score: evalItem.scores?.fluency || 0,
      clarity_score: evalItem.scores?.clarity || 0,
      vocabulary_score: evalItem.scores?.vocabulary || 0,
      confidence_score: evalItem.scores?.confidence || 0,
      performance_category: evalItem.performance_category || "Needs Improvement",
      strengths: evalItem.feedback?.strengths || [],
      improvements: evalItem.feedback?.improvements || [],
      suggestions: evalItem.feedback?.suggestions || [],
      summary: evalItem.feedback?.summary || ""
    };
    onViewReport(flattenedResult);
  };

  // Filter & Sort
  const filteredEvaluations = evaluations.filter(e => 
    e.transcript.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedEvaluations = [...filteredEvaluations].sort((a, b) => {
    const dateA = new Date(a.rawDate).getTime();
    const dateB = new Date(b.rawDate).getTime();
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Progress Tracking variables (using raw database list, ordered newest first)
  const newestFirstHistory = [...evaluations].sort((a, b) => 
    new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime()
  );

  const totalEvaluations = newestFirstHistory.length;
  let latestScore = 0;
  let previousScore = 0;
  let scoreDiff = 0;

  if (totalEvaluations > 0) {
    latestScore = newestFirstHistory[0].scores.overall;
    if (totalEvaluations > 1) {
      previousScore = newestFirstHistory[1].scores.overall;
      scoreDiff = latestScore - previousScore;
    }
  }

  // Draw Trend SVG Line Chart coordinates helper
  const renderTrendChart = () => {
    if (totalEvaluations < 2) return null;

    // Draw the latest 10 items chronologically (oldest to newest)
    const items = [...newestFirstHistory].slice(0, 10).reverse();
    const width = 280;
    const height = 80;
    const padding = 10;
    
    const points = items.map((item, index) => {
      const x = padding + (index / (items.length - 1)) * (width - 2 * padding);
      // invert Y coordinate (max score 100 on top: 0, min score 0 on bottom: height)
      const y = height - padding - (item.scores.overall / 100) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width={width} height={height} style={{ overflow: 'visible', margin: '15px 0 5px 0' }}>
        {/* Draw subtle grid line references */}
        <line x1={0} y1={height - padding} x2={width} y2={height - padding} stroke="rgba(255,255,255,0.05)" strokeWidth={1} strokeDasharray="3,3" />
        <line x1={0} y1={padding} x2={width} y2={padding} stroke="rgba(255,255,255,0.05)" strokeWidth={1} strokeDasharray="3,3" />
        
        {/* Sparkline gradient fill */}
        <defs>
          <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25"/>
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0"/>
          </linearGradient>
        </defs>

        {/* Shaded Area underneath path */}
        <polygon 
          points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
          fill="url(#sparklineGrad)"
        />

        {/* Primary Trend Line */}
        <polyline
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          style={{ filter: 'drop-shadow(0 2px 4px rgba(99,102,241,0.3))' }}
        />

        {/* Interactive node dots */}
        {items.map((item, index) => {
          const x = padding + (index / (items.length - 1)) * (width - 2 * padding);
          const y = height - padding - (item.scores.overall / 100) * (height - 2 * padding);
          return (
            <g key={item.id}>
              <circle
                cx={x}
                cy={y}
                r={4}
                fill="var(--color-secondary)"
                stroke="var(--color-bg)"
                strokeWidth={1}
              />
              {/* Score text directly under/over nodes */}
              <text x={x} y={y - 8} fontSize="8" fill="var(--color-text-secondary)" textAnchor="middle" fontWeight="bold">
                {item.scores.overall}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="container" style={{ maxWidth: '950px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      
      {/* Header title cards */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Archived Records
          </span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, margin: '4px 0 0 0', color: 'var(--color-text-primary)' }}>
            Evaluation History
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
            Manage previous recording scorecard metrics and monitor your progress over time.
          </p>
        </div>
        
        <button 
          className="ss-btn ss-btn-secondary" 
          onClick={fetchHistory}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={14} className={loading ? 'spin-animation' : ''} /> Refresh History
        </button>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '8px',
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '2rem',
          color: 'var(--color-danger)'
        }}>
          <AlertCircle size={20} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          <div className="spinner-border text-primary" role="status" style={{ margin: '0 auto 1rem auto' }}></div>
          <p style={{ margin: 0, fontSize: '0.95rem' }}>Loading speech database histories...</p>
        </div>
      ) : (
        <>
          {/* PROGRESS TRACKING DASHBOARD WIDGET */}
          {totalEvaluations > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
              
              {/* Metrics summary card */}
              <div className="card shadow-sm" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '130px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Score Comparison
                  </span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '8px' }}>
                    <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                      {latestScore}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
                      latest score
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid var(--color-border)', paddingTop: '10px', marginTop: '10px' }}>
                  {totalEvaluations > 1 ? (
                    <>
                      <div style={{
                        display: 'inline-flex',
                        padding: '4px',
                        borderRadius: '50%',
                        background: scoreDiff >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: scoreDiff >= 0 ? 'var(--color-secondary)' : 'var(--color-danger)'
                      }}>
                        {scoreDiff >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                      </div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                        {scoreDiff >= 0 ? `Improved by ${scoreDiff}` : `Decreased by ${Math.abs(scoreDiff)}`} points from previous session ({previousScore})
                      </span>
                    </>
                  ) : (
                    <>
                      <Minus size={16} style={{ color: 'var(--color-text-light)' }} />
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>
                        Record another speech to start comparative tracking.
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Sparkline chart card */}
              <div className="card shadow-sm" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', alignSelf: 'flex-start' }}>
                  Overall Score Trend Line (Last 10)
                </span>
                {totalEvaluations > 1 ? (
                  renderTrendChart()
                ) : (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-light)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                    <BarChart2 size={24} style={{ opacity: 0.3, marginBottom: '6px' }} />
                    Trend line charts require at least 2 sessions.
                  </div>
                )}
              </div>

            </div>
          )}

          {/* SEARCH & FILTERS CONTROLS */}
          {evaluations.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '1rem',
              alignItems: 'center',
              flexWrap: 'wrap',
              marginBottom: '1.5rem',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '10px 15px'
            }}>
              
              <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                <input 
                  type="text"
                  placeholder="Search transcript keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 36px',
                    borderRadius: '6px',
                    border: '1px solid var(--color-border)',
                    background: 'rgba(11, 14, 23, 0.5)',
                    color: 'var(--color-text-primary)',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Sort Date:</label>
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--color-border)',
                    background: 'rgba(11, 14, 23, 0.5)',
                    color: 'var(--color-text-primary)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', marginLeft: 'auto' }}>
                Showing <b>{sortedEvaluations.length}</b> of <b>{evaluations.length}</b> records
              </div>

            </div>
          )}

          {/* HISTORICAL ITEMS LIST CARD GRID */}
          {sortedEvaluations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {sortedEvaluations.map((item) => {
                const overall = item.scores?.overall || 0;
                
                // Score card color mapping helper
                let scoreColor = "var(--color-primary)";
                if (overall >= 90) scoreColor = "#10B981";
                else if (overall >= 75) scoreColor = "#6366F1";
                else if (overall >= 60) scoreColor = "#F59E0B";
                else scoreColor = "#EF4444";

                return (
                  <div 
                    key={item.id}
                    className="card card-hover shadow-sm"
                    onClick={() => handleOpenReport(item)}
                    style={{
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1.5rem',
                      cursor: 'pointer',
                      borderLeft: `5px solid ${scoreColor}`
                    }}
                  >
                    
                    {/* Transcript and Audio metadata details */}
                    <div style={{ flex: 1, minWidth: '300px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={13} /> {item.date}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-light)', background: 'rgba(255,255,255,0.03)', padding: '2px 8px', borderRadius: '4px', textTransform: 'capitalize' }}>
                          {item.language || "English"}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-light)', background: 'rgba(255,255,255,0.03)', padding: '2px 8px', borderRadius: '4px' }}>
                          {item.duration ? `${item.duration.toFixed(1)}s` : "0.0s"}
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: scoreColor, background: `${scoreColor}10`, padding: '2px 8px', borderRadius: '4px' }}>
                          {item.performance_category || "Average"}
                        </span>
                      </div>

                      <p style={{
                        margin: 0,
                        fontSize: '0.9rem',
                        color: 'var(--color-text-primary)',
                        lineHeight: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        "{item.transcript}"
                      </p>
                    </div>

                    {/* overall rating wheel / number info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-light)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Overall Score</span>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                          {overall}<span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)', fontWeight: 500 }}>/100</span>
                        </div>
                      </div>

                      {/* Interactive Buttons Container */}
                      <div style={{ display: 'flex', gap: '6px' }} onClick={e => e.stopPropagation()}>
                        
                        <button 
                          className="ss-btn ss-btn-secondary" 
                          onClick={() => handleOpenReport(item)}
                          style={{ padding: '8px' }}
                          title="Open Report Card"
                        >
                          <Eye size={14} />
                        </button>
                        
                        <button 
                          className="ss-btn ss-btn-secondary" 
                          onClick={() => window.open(`${BACKEND_BASE}/api/v1/report/${item.id}/pdf`, '_blank')}
                          style={{ padding: '8px' }}
                          title="Download PDF report"
                        >
                          <Download size={14} />
                        </button>

                        <button 
                          className="ss-btn" 
                          onClick={(e) => handleDelete(e, item.id)}
                          style={{ padding: '8px', background: 'rgba(239,68,68,0.1)', color: '#EF4444', borderWidth: 0 }}
                          title="Delete permanently"
                        >
                          <Trash2 size={14} />
                        </button>

                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            /* EMPTY HISTORY STATE BLOCK */
            <div className="card shadow-lg" style={{ textAlign: 'center', padding: '5rem 2rem', position: 'relative' }}>
              <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.05)', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
                <History size={40} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>
                No Evaluations Yet
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', maxWidth: '425px', margin: '0 auto 2rem auto', lineHeight: 1.5 }}>
                Record some audio or import WAV clips to populate your personalized performance list.
              </p>
              <button 
                className="ss-btn ss-btn-primary" 
                onClick={onNavigateToEvaluation}
              >
                Launch Evaluation Hub
              </button>
            </div>
          )}
        </>
      )}

      {/* Embedded Spinner CSS Styling rule */}
      <style>{`
        .spin-animation {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  );
}
export default EvaluationHistory;
