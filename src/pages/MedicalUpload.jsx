import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, ArrowRight, AlertTriangle } from 'lucide-react';
import DragDropZone from '../components/DragDropZone';

export default function MedicalUpload() {
  const [file, setFile] = useState(null);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const navigate = useNavigate();

  const handleAnalyze = () => {
    if (!file || !disclaimerAccepted) return;

    navigate('/loading', {
      state: {
        file,
        variant: 'medical',
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <div className="badge badge-medical" style={{ marginBottom: 'var(--space-sm)' }}>
          <Stethoscope size={12} />
          Medical Flow
        </div>
        <h1 className="page-title">Upload Medical Report</h1>
        <p className="page-subtitle">
          Upload an image or PDF of a medical report or lab result. We'll simplify and highlight key findings.
        </p>
      </div>

      <DragDropZone
        onFileSelect={setFile}
        accept="image/jpeg, image/png, image/jpg, application/pdf"
        variant="medical"
      />

      <div style={{ marginTop: 'var(--space-xl)', padding: 'var(--space-md)', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--color-error)', fontWeight: 600, marginBottom: 'var(--space-sm)' }}>
          <AlertTriangle size={18} />
          <span>Disclaimer</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)', lineHeight: 1.5 }}>
          This application provides automated summaries and is NOT a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        </p>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
          <input 
            type="checkbox" 
            checked={disclaimerAccepted}
            onChange={(e) => setDisclaimerAccepted(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: 'var(--color-error)' }}
          />
          I understand this is not medical advice.
        </label>
      </div>

      <div style={{ marginTop: 'var(--space-xl)', display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
        <button
          className="btn btn-medical btn-lg"
          onClick={handleAnalyze}
          disabled={!file || !disclaimerAccepted}
          style={{ opacity: (file && disclaimerAccepted) ? 1 : 0.4, cursor: (file && disclaimerAccepted) ? 'pointer' : 'not-allowed' }}
        >
          Analyze Report <ArrowRight size={18} />
        </button>

        {(!file || !disclaimerAccepted) && (
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>
            {!file ? 'Select a document to continue' : 'Please accept the disclaimer'}
          </span>
        )}
      </div>
    </div>
  );
}
