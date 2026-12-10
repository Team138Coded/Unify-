import { useEffect, useRef, useState } from 'react';

const SearchBar = ({ onSearch }) => {
  const [value, setValue] = useState('');
  const timeoutRef = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(timeoutRef.current);
    },
    []
  );

  const handleChange = (event) => {
    const newValue = event.target.value;
    setValue(newValue);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onSearch(newValue);
    }, 400);
  };

  const clearSearch = () => {
    clearTimeout(timeoutRef.current);
    setValue('');
    onSearch('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      clearSearch();
      event.currentTarget.blur();
    }
  };

  return (
    <div className="search">
      <input
        type="text"
        className="search__input"
        placeholder="Search vendors or products..."
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label="Search"
        role="search"
      />
      {value ? (
        <button type="button" className="search__clear" onClick={clearSearch} aria-label="Clear search">
          ×
        </button>
      ) : null}
    </div>
  );
};

export default SearchBar;
