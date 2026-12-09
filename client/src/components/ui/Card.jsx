const Card = ({ as: Tag = 'div', children, className = '', ...rest }) => (
  <Tag className={`card ${className}`.trim()} {...rest}>
    {children}
  </Tag>
);

export default Card;