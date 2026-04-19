import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  BookOpen,
  Stethoscope,
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  Clock,
  FileText,
  Brain,
  CheckCircle2,
} from 'lucide-react';
import { loadHistory } from '../data/mockHistory';

export default function Home() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, student: 0, medical: 0 });

  useEffect(() => {
    const history = loadHistory();
    setStats({
      total: history.length,
      student: history.filter((h) => h.type === 'student').length,
      medical: history.filter((h) => h.type === 'medical').length,
    });
  }, []);

  return (
    <div className="home-page">
      {/* ─── HERO ─── */}
      <section className="home-hero">
        <div className="badge badge-accent" style={{ marginBottom: 'var(--space-lg)' }}>
          <Sparkles size={12} />
          AI-Powered Analysis
        </div>

        <h1 className="home-hero-title">
          Turn images into
          <br />
          <span className="gradient-text">actionable insights</span>
        </h1>

        <p className="home-hero-subtitle">
          Upload student notes or medical reports and let AI extract, summarize,
          and analyze the content for you — all processed locally on your machine.
        </p>

        {/* Quick stats strip */}
        <div className="home-stats">
          <div className="home-stat">
            <FileText size={16} className="text-accent" />
            <span className="home-stat-value">{stats.total}</span>
            <span className="home-stat-label">Analyses</span>
          </div>
          <div className="home-stat-divider" />
          <div className="home-stat">
            <BookOpen size={16} className="text-accent" />
            <span className="home-stat-value">{stats.student}</span>
            <span className="home-stat-label">Student</span>
          </div>
          <div className="home-stat-divider" />
          <div className="home-stat">
            <Stethoscope size={16} className="text-medical" />
            <span className="home-stat-value">{stats.medical}</span>
            <span className="home-stat-label">Medical</span>
          </div>
        </div>
      </section>

      {/* ─── FLOW CARDS ─── */}
      <section className="home-cards">
        {/* Student Card */}
        <div
          className="card card-accent home-card"
          onClick={() => navigate('/student/upload')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/student/upload')}
          role="button"
          tabIndex={0}
        >
          <div className="home-card-icon student">
            <BookOpen size={32} />
          </div>

          <h2 className="home-card-title">Student Notes Analyzer</h2>

          <p className="home-card-desc">
            Upload handwritten or typed notes. Get concise summaries, extracted key
            points, and auto-generated study questions to boost your revision.
          </p>

          <ul className="home-card-features">
            <li><CheckCircle2 size={14} /> Smart text extraction</li>
            <li><CheckCircle2 size={14} /> Key concept highlighting</li>
            <li><CheckCircle2 size={14} /> Auto-generated Q&amp;A</li>
          </ul>

          <button className="btn btn-primary" style={{ marginTop: 'auto' }}>
            Analyze Notes <ArrowRight size={16} />
          </button>
        </div>

        {/* Medical Card */}
        <div
          className="card card-medical home-card"
          onClick={() => navigate('/medical/upload')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/medical/upload')}
          role="button"
          tabIndex={0}
        >
          <div className="home-card-icon medical">
            <Stethoscope size={32} />
          </div>

          <h2 className="home-card-title">Medical Report Assistant</h2>

          <p className="home-card-desc">
            Upload medical reports and lab results for simplified explanations,
            key finding extraction, and actionable health recommendations.
          </p>

          <ul className="home-card-features">
            <li><CheckCircle2 size={14} /> Lab value interpretation</li>
            <li><CheckCircle2 size={14} /> Abnormal flag detection</li>
            <li><CheckCircle2 size={14} /> Plain-language summaries</li>
          </ul>

          <button className="btn btn-medical" style={{ marginTop: 'auto' }}>
            Analyze Report <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="home-how-it-works">
        <h2 className="home-section-title">How it works</h2>

        <div className="home-steps">
          <div className="home-step">
            <div className="home-step-number">1</div>
            <div className="home-step-content">
              <h3>Upload your image</h3>
              <p>Drag and drop or browse for a photo of notes or a medical report.</p>
            </div>
          </div>

          <div className="home-step-connector" />

          <div className="home-step">
            <div className="home-step-number">2</div>
            <div className="home-step-content">
              <h3>AI extracts &amp; analyzes</h3>
              <p>Text is extracted via OCR and processed by a local AI model.</p>
            </div>
          </div>

          <div className="home-step-connector" />

          <div className="home-step">
            <div className="home-step-number">3</div>
            <div className="home-step-content">
              <h3>Review your results</h3>
              <p>Get summaries, key points, questions, or medical findings instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURES STRIP ─── */}
      <section className="home-features-strip">
        <div className="home-feature-pill">
          <Zap size={16} />
          <span>Fast Processing</span>
        </div>
        <div className="home-feature-pill">
          <Shield size={16} />
          <span>100% Local &amp; Private</span>
        </div>
        <div className="home-feature-pill">
          <Brain size={16} />
          <span>AI-Powered</span>
        </div>
        <div className="home-feature-pill">
          <Clock size={16} />
          <span>History Saved</span>
        </div>
      </section>
    </div>
  );
}
