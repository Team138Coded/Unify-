import React from 'react';

const NotFound = () => {
  return (
    <div className="not-found">
      <h1 className="not-found__title">404 - Page Not Found</h1>
      <p className="not-found__subtitle">The page you're looking for doesn't exist.</p>
      <a href="/" className="not-found__link">Go back to Home</a>
    </div>
  );
};

export default NotFound;