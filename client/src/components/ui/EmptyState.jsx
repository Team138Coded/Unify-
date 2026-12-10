import Button from './Button';

const EmptyState = ({ title, subtitle, actionLabel, onAction }) => (
  <div className="empty-state">
    <span className="empty-state__mark" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M4 20V10a8 8 0 0 1 16 0v10" />
        <path d="M4 13h16" />
      </svg>
    </span>
    <h3 className="empty-state__title">{title}</h3>
    {subtitle && <p className="empty-state__subtitle">{subtitle}</p>}
    {actionLabel && onAction && (
      <Button variant="secondary" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
