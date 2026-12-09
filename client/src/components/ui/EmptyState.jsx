import Button from './Button';

const EmptyState = ({ icon = '🔍', title, subtitle, actionLabel, onAction }) => (
  <div className="empty-state">
    <span className="empty-state__icon" aria-hidden="true">
      {icon}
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