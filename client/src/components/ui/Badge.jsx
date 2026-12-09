import { categoryLabel } from '../../lib/categories';

const Badge = ({ category, children, className = '' }) => (
  <span className={`badge badge--${category || 'default'} ${className}`.trim()}>
    {children === undefined ? categoryLabel(category) : children}
  </span>
);

export default Badge;