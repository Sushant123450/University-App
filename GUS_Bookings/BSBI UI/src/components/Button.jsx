import React from 'react';

const Button = ({ text, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-gray-700 text-white hover:bg-gray-600 py-2 px-4 rounded transition"
    >
      {text}
    </button>
  );
};

export default Button;
