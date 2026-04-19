import { useState, useRef, useCallback } from 'react';
import { Upload, FileImage, FileText, X, AlertCircle } from 'lucide-react';

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/pdf',
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.pdf'];

export default function DragDropZone({
  onFileSelect,
  accept = 'image/jpeg, image/png, image/jpg, application/pdf',
  variant = 'student',
  maxSizeMB = 50,
}) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const isMedical = variant === 'medical';

  const handleFile = useCallback((selectedFile) => {
    setError('');
    if (!selectedFile) return;

    // Validate size
    if (selectedFile.size === 0) {
      setError('This file is empty (0 bytes). Please select a valid document.');
      return;
    }

    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large (${formatSize(selectedFile.size)}). Maximum is ${maxSizeMB} MB.`);
      return;
    }

    // Validate type — check both MIME type and extension
    const ext = '.' + selectedFile.name.split('.').pop().toLowerCase();
    const typeOk = ALLOWED_TYPES.includes(selectedFile.type);
    const extOk = ALLOWED_EXTENSIONS.includes(ext);

    if (!typeOk && !extOk) {
      setError(`Unsupported file type "${ext}". Please upload a PDF or image (JPG, PNG).`);
      return;
    }

    setFile(selectedFile);
    onFileSelect?.(selectedFile);
  }, [maxSizeMB, onFileSelect]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) {
      setError('No file detected. Please try again.');
      return;
    }
    handleFile(droppedFile);
  };

  const handleInputChange = (e) => {
    const selected = e.target.files?.[0];
    handleFile(selected);
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setError('');
    onFileSelect?.(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <div
        className={`drag-drop-zone ${isMedical ? 'medical' : ''} ${dragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload file"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />

        <div className="drag-drop-icon">
          <Upload size={28} />
        </div>

        <p className="drag-drop-title">
          {file ? 'File ready' : 'Drop your document here'}
        </p>

        <p className="drag-drop-subtitle">
          {file ? 'Click to change file' : 'or click to browse from your device'}
        </p>

        <span className="drag-drop-hint">
          PDF, PNG, JPG up to {maxSizeMB} MB
        </span>

        {file && (
          <div className="file-preview">
            {file.type === 'application/pdf' ? (
              <FileText size={22} className={isMedical ? 'text-medical' : 'text-accent'} />
            ) : (
              <FileImage size={22} className={isMedical ? 'text-medical' : 'text-accent'} />
            )}
            <div className="file-preview-info">
              <div className="file-preview-name">{file.name}</div>
              <div className="file-preview-size">{formatSize(file.size)}</div>
            </div>
            <button className="file-preview-remove" onClick={removeFile} aria-label="Remove file">
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginTop: 'var(--space-sm)' }}>
          <AlertCircle size={14} color="var(--color-error)" />
          <p style={{ color: 'var(--color-error)', fontSize: '0.85rem', margin: 0 }}>
            {error}
          </p>
        </div>
      )}
    </div>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
