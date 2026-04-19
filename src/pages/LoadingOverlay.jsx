import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { addToHistory } from '../data/mockHistory';
import { uploadDocument } from '../utils/apiUtils';

const MESSAGES = [
  'Uploading file…',
  'Extracting text from document…',
  'Running OCR pipeline…',
  'Analyzing with AI model…',
  'This may take a moment for large files…',
  'Still processing — hang tight…',
];

export default function LoadingOverlay() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const uploadingRef = useRef(false);

  const { file, variant } = location.state || {};
  const isMedical = variant === 'medical';

  const doUpload = async () => {
    if (uploadingRef.current) return; // prevent duplicate uploads
    uploadingRef.current = true;
    setError('');
    setElapsedSec(0);

    // Rotate status messages
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2500);

    // Elapsed timer
    const timerInterval = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    try {
      const data = await uploadDocument(file, variant);

      const previewText = data.cleanedText
        ? data.cleanedText.substring(0, 100) + '…'
        : 'Analysis completed.';

      const entry = {
        id: Date.now().toString(),
        type: variant,
        fileName: data.fileName || file?.name || 'document',
        date: new Date().toISOString(),
        status: 'completed',
        preview: previewText,
        backendData: data,
      };

      addToHistory(entry);
      clearInterval(msgInterval);
      clearInterval(timerInterval);
      navigate(`/results/${entry.id}?type=${variant}`, { replace: true });
    } catch (err) {
      clearInterval(msgInterval);
      clearInterval(timerInterval);
      setError(err.message || 'Something went wrong. Please try again.');
      uploadingRef.current = false;
    }
  };

  useEffect(() => {
    if (!file) {
      setError('No file provided. Please go back and select a document.');
      return;
    }
    doUpload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount((c) => c + 1);
  };

  return (
    <div
      className={`loading-overlay ${isMedical ? 'medical' : ''}`}
      style={{
        position: 'fixed', top: 0, left: 0,
        width: '100%', height: '100%', zIndex: 9999,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'var(--color-bg-base)',
      }}
    >
      {error ? (
        <div style={{
          textAlign: 'center', padding: 'var(--space-xl)',
          background: 'var(--color-bg-card)', borderRadius: 'var(--radius-lg)',
          maxWidth: '440px', width: '90%',
        }}>
          <AlertCircle size={36} color="var(--color-error)" style={{ marginBottom: 'var(--space-md)' }} />
          <p style={{ color: 'var(--color-error)', fontSize: '1.1rem', fontWeight: 600, marginBottom: 'var(--space-sm)' }}>
            Upload Error
          </p>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-xl)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            {error}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={handleRetry}>
              <RefreshCw size={14} /> Retry
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="loading-spinner">
            <Loader2
              className="spinner-icon"
              size={48}
              color={isMedical ? 'var(--color-medical)' : 'var(--color-accent)'}
              style={{ animation: 'spin 1s linear infinite' }}
            />
          </div>
          <p className="loading-text" style={{
            marginTop: 'var(--space-md)', fontSize: '1.1rem',
            fontWeight: 500, color: 'var(--color-text-primary)',
          }}>
            {MESSAGES[messageIndex]}
          </p>
          <p style={{
            marginTop: 'var(--space-sm)', fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
          }}>
            {elapsedSec > 0 && `${elapsedSec}s elapsed`}
          </p>
        </>
      )}
    </div>
  );
}
