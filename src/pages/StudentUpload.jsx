import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ArrowRight } from 'lucide-react';
import DragDropZone from '../components/DragDropZone';

export default function StudentUpload() {
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const handleAnalyze = () => {
    if (!file) return;

    navigate('/loading', {
      state: {
        file,
        variant: 'student',
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <div className="badge badge-accent" style={{ marginBottom: 'var(--space-sm)' }}>
          <BookOpen size={12} />
          Student Flow
        </div>
        <h1 className="page-title">Upload Notes</h1>
        <p className="page-subtitle">
          Upload an image or PDF of your handwritten or typed notes. We'll extract and analyze the content.
        </p>
      </div>

      <DragDropZone
        onFileSelect={setFile}
        accept="image/jpeg, image/png, image/jpg, application/pdf"
        variant="student"
      />

      <div style={{ marginTop: 'var(--space-xl)', display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleAnalyze}
          disabled={!file}
          style={{ opacity: file ? 1 : 0.4, cursor: file ? 'pointer' : 'not-allowed' }}
        >
          Analyze Notes <ArrowRight size={18} />
        </button>

        {!file && (
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>
            Select a document to continue
          </span>
        )}
      </div>
    </div>
  );
}
