const Brand = ({ size = 'md', className = '' }) => (
  <span className={`brand brand--${size} ${className}`.trim()}>
    <span className="brand__mark" aria-hidden="true">
      <img src="/logo.png" alt="" />
    </span>
    <span className="brand__word">Unify</span>
  </span>
);

export default Brand;
