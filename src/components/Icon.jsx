import React from 'react';
import './../styles/Icon.css';

const Icon = ({ name, size = 'medium', color, className = '' }) => {
  return (
    <span 
      className={`material-icons icon icon-${size} ${className}`}
      style={{ color }}
    >
      {name}
    </span>
  );
};

export default Icon;