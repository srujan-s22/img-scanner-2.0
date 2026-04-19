import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

export default function MedicalRecommendationPanel({ recommendation }) {
  if (!recommendation) return null;

  const isEmergency = recommendation.urgencyLevel === 'high';

  return (
    <div style={{
      marginTop: 'var(--space-xl)',
      padding: 'var(--space-md)',
      borderRadius: 'var(--radius-lg)',
      background: isEmergency ? 'rgba(255, 60, 60, 0.1)' : 'var(--color-bg-card)',
      border: `1px solid ${isEmergency ? 'var(--color-error)' : 'var(--color-border)'}`
    }}>
      <h2 style={{
        fontSize: '1rem',
        fontWeight: 600,
        marginBottom: '0.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-sm)',
        color: isEmergency ? 'var(--color-error)' : 'var(--color-medical)'
      }}>
        {isEmergency ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
        {isEmergency ? 'High Urgency Detected' : 'Medical Assistance Detected'}
      </h2>
      <p style={{
        color: 'var(--color-text-secondary)',
        fontSize: '0.9rem',
        lineHeight: 1.5,
        marginBottom: 'var(--space-sm)'
      }}>
        {recommendation.reason}
      </p>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
        <Info size={14} color="var(--color-text-muted)" />
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          Suggested Category Focus: <strong>{recommendation.recommendedCategory.toUpperCase()}</strong>
        </span>
      </div>
    </div>
  );
}
