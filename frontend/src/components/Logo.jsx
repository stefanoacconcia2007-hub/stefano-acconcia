import React from 'react';

const ModulPACLogo = ({ className = "h-10 w-10" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Modular Cubes Stack - White version for contrast on gradient background */}
      
      {/* Cube 1 - Bottom (Largest) */}
      <g transform="translate(15, 50)">
        {/* Front face */}
        <path d="M 0 18 L 18 9 L 36 18 L 18 27 Z" fill="white" opacity="1" />
        {/* Top face */}
        <path d="M 18 9 L 36 18 L 36 0 L 18 -9 Z" fill="white" opacity="0.7" />
        {/* Side face */}
        <path d="M 0 18 L 0 0 L 18 -9 L 18 9 Z" fill="white" opacity="0.85" />
      </g>
      
      {/* Cube 2 - Middle */}
      <g transform="translate(28, 32)">
        <path d="M 0 14 L 14 7 L 28 14 L 14 21 Z" fill="white" opacity="0.95" />
        <path d="M 14 7 L 28 14 L 28 0 L 14 -7 Z" fill="white" opacity="0.65" />
        <path d="M 0 14 L 0 0 L 14 -7 L 14 7 Z" fill="white" opacity="0.8" />
      </g>
      
      {/* Cube 3 - Top (Smallest) */}
      <g transform="translate(42, 18)">
        <path d="M 0 11 L 11 5.5 L 22 11 L 11 16.5 Z" fill="white" opacity="0.9" />
        <path d="M 11 5.5 L 22 11 L 22 0 L 11 -5.5 Z" fill="white" opacity="0.6" />
        <path d="M 0 11 L 0 0 L 11 -5.5 L 11 5.5 Z" fill="white" opacity="0.75" />
      </g>
      
      {/* Rising Arrow */}
      <path
        d="M 60 70 Q 65 55, 72 45 T 82 25"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />
      
      {/* Arrow Head */}
      <path
        d="M 82 25 L 75 28 M 82 25 L 79 33"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />
      
      {/* Plus signs - representing accumulation */}
      <g opacity="0.8">
        <path d="M 70 60 L 76 60 M 73 57 L 73 63" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export default ModulPACLogo;
