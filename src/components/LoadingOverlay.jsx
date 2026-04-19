import { useState, useEffect } from 'react';

const STUDENT_MESSAGES = [
  'Scanning your notes...',
  'Extracting text from image...',
  'Analyzing handwriting...',
  'Identifying key concepts...',
  'Generating summary...',
  'Almost done...',
];

const MEDICAL_MESSAGES = [
  'Scanning medical report...',
  'Extracting report data...',
  'Analyzing medical terminology...',
  'Identifying key findings...',
  'Cross-referencing results...',
  'Generating medical summary...',
];

export default function LoadingOverlay({ isVisible, variant = 'student' }) {
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = variant === 'medical' ? MEDICAL_MESSAGES : STUDENT_MESSAGES;
  const isMedical = variant === 'medical';

  useEffect(() => {
    if (!isVisible) {
      setMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [isVisible, messages.length]);

  if (!isVisible) return null;

  return (
    <div className="loading-overlay">
      <div className={`loading-spinner ${isMedical ? 'medical' : ''}`} />
      <p className="loading-text">{messages[messageIndex]}</p>
      <div className="loading-progress">
        <div className={`loading-progress-bar ${isMedical ? 'medical' : ''}`} />
      </div>
      <p className="loading-subtext">This may take a few moments</p>
    </div>
  );
}
