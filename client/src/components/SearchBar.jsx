import { useRef, useState, useEffect } from 'react';

const SearchBar = ({ onSearch }) => {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onSearch(newValue);
    }, 400);
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setValue('');
      onSearch('');
      if (inputRef.current) {
        inputRef.current.blur();
      }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="text"
        placeholder="Search vendors or products..."
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          padding: '12px 48px 12px 16px',
          fontSize: '16px',
          border: '1px solid #e2e8f0',
          borderRadius: '25px',
          outline: 'none',
          transition: 'border-color 0.2s',
          borderColor: isFocused ? '#9f7a38' : '#e2e8f0'
        }}
        aria-label="Search"
        role="search"
      />
      {value ? (
        <button
          type="button"
          style={{
            position: 'absolute',
            right: '12px',
            background: 'none',
            border: 'none',
            color: '#6b7280',
            cursor: 'pointer',
            padding: '0',
            fontSize: '18px',
            lineHeight: '1',
          }}
          onClick={(e) => {
            e.stopPropagation();
            setValue('');
            onSearch('');
          }}
          aria-label="Clear search">
          ×
        </button>
      ) : null}
    </div>
  );
};

export default SearchBar;