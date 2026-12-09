import Spinner from './Spinner';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...rest
}) => (
  <button
    type={type}
    className={`btn btn--${variant} btn--${size} ${className}`.trim()}
    disabled={disabled || loading}
    aria-busy={loading}
    {...rest}
  >
    {loading && <Spinner size="sm" />}
    <span>{children}</span>
  </button>
);

export default Button;