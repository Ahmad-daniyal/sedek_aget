const TONES = {
  DRAFT: 'neutral',
  PENDING: 'warning',
  PUBLISHED: 'success',
  ACTIVE: 'success',
  CLOSED: 'neutral',
  SUSPENDED: 'danger',
  FREELANCE: 'info'
};

export default function StatusBadge({ status, label }) {
  return (
    <span className={`status-badge status-badge--${TONES[status] || 'neutral'}`}>
      {label || status}
    </span>
  );
}
