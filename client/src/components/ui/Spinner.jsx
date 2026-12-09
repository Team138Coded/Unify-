const Spinner = ({ size = 'md' }) => (
  <span className={`spinner spinner--${size}`} role="status" aria-label="Loading" />
);

export default Spinner;