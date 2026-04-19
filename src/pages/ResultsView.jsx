import { useState, useEffect, Component } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import {
  FileText,
  Lightbulb,
  HelpCircle,
  Stethoscope,
  BookOpen,
  ArrowLeft,
  Download,
  Share2,
  AlertCircle,
} from 'lucide-react';
import { loadHistory } from '../data/mockHistory';
import { normalizeStudentResponse, normalizeMedicalResponse } from '../utils/responseNormalizer';
import HospitalMap from '../components/HospitalMap';
import MedicalRecommendationPanel from '../components/MedicalRecommendationPanel';

/* ─── Error Boundary ─── */
class ResultsErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.error('ResultsView error boundary:', err); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
          <AlertCircle size={36} color="var(--color-error)" style={{ marginBottom: 'var(--space-md)' }} />
          <h2 style={{ color: 'var(--color-error)' }}>Something went wrong</h2>
          <p className="text-muted" style={{ marginTop: 'var(--space-sm)' }}>The results could not be displayed.</p>
          <button className="btn btn-outline" style={{ marginTop: 'var(--space-lg)' }} onClick={() => window.history.back()}>
            Go Back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ─── Placeholder fallback data for demo entries ─── */
const STUDENT_FALLBACK = {
  summary: 'These notes cover the fundamentals of photosynthesis in plants, including the light-dependent and light-independent reactions, the role of chlorophyll, and the Calvin cycle.',
  keyPoints: [
    'Photosynthesis occurs in chloroplasts using chlorophyll pigment',
    'Light reactions happen in the thylakoid membranes',
    'The Calvin cycle occurs in the stroma',
    'ATP and NADPH are produced during light-dependent reactions',
    'Carbon fixation converts CO₂ into organic molecules',
  ],
  questions: [
    'What is the primary function of the Calvin cycle?',
    'How do light-dependent and light-independent reactions differ?',
    'What role does chlorophyll play in photosynthesis?',
    'Explain the significance of carbon fixation in plant metabolism.',
  ],
};

const MEDICAL_FALLBACK = {
  summary: 'This lab report shows a Complete Blood Count (CBC) panel with some values outside the normal reference ranges.',
  findings: [
    { label: 'WBC', value: '12.3 × 10⁹/L', status: 'high', note: 'Slightly elevated' },
    { label: 'RBC', value: '4.8 × 10¹²/L', status: 'normal', note: 'Within normal range' },
    { label: 'CRP', value: '8.5 mg/L', status: 'high', note: 'Elevated — suggests inflammation' },
  ],
  warnings: [
    'Follow up with a healthcare provider',
    'Consider a repeat test in 2–4 weeks',
  ],
};

/* ─── Main Component ─── */
export default function ResultsView() {
  const [searchParams] = useSearchParams();
  const { id } = useParams();
  const navigate = useNavigate();
  const type = searchParams.get('type') || 'student';
  const isMedical = type === 'medical';
  const [fileName, setFileName] = useState('');
  const [normalized, setNormalized] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) { setNotFound(true); return; }

    const history = loadHistory();
    const entry = history.find(item => item.id === id);

    if (!entry) {
      setNotFound(true);
      return;
    }

    setFileName(entry.fileName || '');

    if (entry.backendData) {
      const norm = isMedical
        ? normalizeMedicalResponse(entry.backendData)
        : normalizeStudentResponse(entry.backendData);
      setNormalized(norm);
    }
    // No backendData means it's a demo entry — we'll fall through to fallback data
  }, [id, isMedical]);

  if (notFound) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
        <AlertCircle size={36} color="var(--color-text-muted)" style={{ marginBottom: 'var(--space-md)' }} />
        <h2 style={{ color: 'var(--color-text-primary)' }}>Result not found</h2>
        <p className="text-muted" style={{ marginTop: 'var(--space-sm)' }}>
          This analysis may have been cleared from history, or the page was refreshed.
        </p>
        <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }} onClick={() => navigate('/')}>
          Go Home
        </button>
      </div>
    );
  }

  const handleExport = () => {
    if (!normalized) return;
    const content = JSON.stringify(normalized, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analysis_${id}_${type}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Analysis Result - ${fileName}`,
          url: url,
        });
      } catch (err) {
        console.error('Share failed', err);
      }
    } else {
      navigator.clipboard.writeText(url)
        .then(() => alert('Link copied to clipboard!'))
        .catch(() => alert('Failed to copy link.'));
    }
  };

  return (
    <ResultsErrorBoundary>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
          <div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--space-sm)' }}>
              <ArrowLeft size={16} /> Back
            </button>
            <div className={`badge ${isMedical ? 'badge-medical' : 'badge-accent'}`} style={{ marginBottom: 'var(--space-sm)' }}>
              {isMedical ? <Stethoscope size={12} /> : <BookOpen size={12} />}
              {isMedical ? 'Medical Report' : 'Student Notes'}
            </div>
            <h1 className="page-title">Analysis Results</h1>
            {fileName && <p style={{ fontSize: '0.9rem', color: 'var(--color-text-primary)', fontWeight: 500, marginBottom: 'var(--space-xs)' }}>File: {fileName}</p>}
            <p className="page-subtitle">
              {isMedical ? "Here's a simplified breakdown of your medical report." : "Here's what we found in your notes."}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button className="btn btn-outline btn-sm" onClick={handleExport}>
              <Download size={14} /> Export
            </button>
            <button className="btn btn-outline btn-sm" onClick={handleShare}>
              <Share2 size={14} /> Share
            </button>
          </div>
        </div>

        {isMedical
          ? <MedicalResultsSection data={normalized} backendData={normalized} />
          : <StudentResultsSection data={normalized} backendData={normalized} />
        }
      </div>
    </ResultsErrorBoundary>
  );
}

/* ─── Student Results Section ─── */
function StudentResultsSection({ data, backendData }) {
  const d = data || STUDENT_FALLBACK;
  const summary = d.summary || 'No summary generated.';
  const keyPoints = Array.isArray(d.keyPoints) ? d.keyPoints : [];
  const questions = Array.isArray(d.questions) ? d.questions : [];
  const hasStructured = summary !== 'No summary generated.' || keyPoints.length > 0 || questions.length > 0;

  return (
    <div className="results-grid">
      {!hasStructured && d.rawModelOutput && (
        <div className="result-section" style={{ gridColumn: '1 / -1', border: '1px solid var(--color-error)' }}>
          <h2 className="result-section-title">
            <FileText size={18} className="text-error" />
            AI Output (Raw)
          </h2>
          <p className="result-section-content" style={{ whiteSpace: 'pre-wrap' }}>
            {typeof d.rawModelOutput === 'string' ? d.rawModelOutput : JSON.stringify(d.rawModelOutput, null, 2)}
          </p>
        </div>
      )}

      <div className="result-section" style={{ gridColumn: '1 / -1' }}>
        <h2 className="result-section-title"><FileText size={18} className="text-accent" /> Summary</h2>
        <p className="result-section-content">{summary}</p>
      </div>

      <div className="result-section">
        <h2 className="result-section-title"><Lightbulb size={18} className="text-accent" /> Key Points</h2>
        <div className="result-section-content">
          {keyPoints.length > 0 ? (
            <ul>{keyPoints.map((p, i) => <li key={i}>{typeof p === 'string' ? p : (p?.value || JSON.stringify(p))}</li>)}</ul>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>No key points detected.</p>
          )}
        </div>
      </div>

      <div className="result-section">
        <h2 className="result-section-title"><HelpCircle size={18} className="text-accent" /> Study Questions</h2>
        <div className="result-section-content">
          {questions.length > 0 ? (
            <ul>{questions.map((q, i) => <li key={i}>{typeof q === 'string' ? q : (q?.value || JSON.stringify(q))}</li>)}</ul>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>No study questions detected.</p>
          )}
        </div>
      </div>

      {backendData && backendData.cleanedText && (
        <div className="result-section" style={{ gridColumn: '1 / -1', marginTop: 'var(--space-md)' }}>
          <h2 className="result-section-title text-muted" style={{ fontSize: '0.9rem' }}>Extracted Raw Text</h2>
          <p className="result-section-content text-muted" style={{
            whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem',
            maxHeight: '300px', overflowY: 'auto',
          }}>
            {backendData.cleanedText}
          </p>
        </div>
      )}
    </div>
  );
}

/* ─── Medical Results Section ─── */
function MedicalResultsSection({ data, backendData }) {
  const d = data || MEDICAL_FALLBACK;
  const summary = d.summary || 'No summary generated.';
  const findings = Array.isArray(d.findings) ? d.findings : [];
  const warnings = Array.isArray(d.warnings) ? d.warnings : [];
  const hasStructured = summary !== 'No summary generated.' || findings.length > 0 || warnings.length > 0;

  return (
    <div className="results-grid">
      {!hasStructured && d.rawModelOutput && (
        <div className="result-section" style={{ gridColumn: '1 / -1', border: '1px solid var(--color-error)' }}>
          <h2 className="result-section-title"><FileText size={18} className="text-error" /> AI Output (Raw)</h2>
          <p className="result-section-content" style={{ whiteSpace: 'pre-wrap' }}>
            {typeof d.rawModelOutput === 'string' ? d.rawModelOutput : JSON.stringify(d.rawModelOutput, null, 2)}
          </p>
        </div>
      )}

      <div className="result-section" style={{ gridColumn: '1 / -1' }}>
        <h2 className="result-section-title"><FileText size={18} className="text-medical" /> Summary</h2>
        <p className="result-section-content">{summary}</p>
      </div>

      <div className="result-section">
        <h2 className="result-section-title"><Stethoscope size={18} className="text-medical" /> Key Findings</h2>
        <div className="result-section-content">
          {findings.length > 0 ? (
            <ul style={{ gap: 'var(--space-md)' }}>
              {findings.map((f, i) => (
                <li key={i} style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <strong>{f.label}:</strong> {f.value}
                    {f.status && f.status !== 'unknown' && (
                      <span
                        className={`badge ${['high','abnormal','elevated'].some(s => (f.status || '').toLowerCase().includes(s)) ? 'badge-medical' : 'badge-neutral'}`}
                        style={{ fontSize: '0.65rem' }}
                      >
                        {f.status}
                      </span>
                    )}
                  </div>
                  {f.note && <span className="text-muted" style={{ fontSize: '0.8rem', marginTop: '2px' }}>{f.note}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>No structured findings detected.</p>
          )}
        </div>
      </div>

      <div className="result-section">
        <h2 className="result-section-title"><Lightbulb size={18} className="text-medical" /> Guidance / Next Steps</h2>
        <div className="result-section-content">
          {warnings.length > 0 ? (
            <ul>{warnings.map((r, i) => <li key={i}>{typeof r === 'string' ? r : (r?.value || JSON.stringify(r))}</li>)}</ul>
          ) : (
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>No warnings or recommendations detected.</p>
          )}
        </div>
      </div>

      {/* Smart Assistance Map */}
      <div style={{ gridColumn: '1 / -1' }}>
        <MedicalRecommendationPanel recommendation={d.recommendation} />
        <HospitalMap recommendation={d.recommendation} />
      </div>

      {backendData && backendData.cleanedText && (
        <div className="result-section" style={{ gridColumn: '1 / -1', marginTop: 'var(--space-md)' }}>
          <h2 className="result-section-title text-muted" style={{ fontSize: '0.9rem' }}>Extracted Raw Text</h2>
          <p className="result-section-content text-muted" style={{
            whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem',
            maxHeight: '300px', overflowY: 'auto',
          }}>
            {backendData.cleanedText}
          </p>
        </div>
      )}
    </div>
  );
}
