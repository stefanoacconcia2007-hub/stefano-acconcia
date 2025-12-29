import React from 'react';

const ModulPACLogo = ({ className = "h-10 w-10" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="50%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      
      {/* Background Circle */}
      <circle cx="50" cy="50" r="48" fill="url(#circleGrad)" opacity="0.15" />
      
      {/* Modular Cubes Stack - Representing Accumulation */}
      
      {/* Cube 1 - Bottom (Largest) */}
      <g transform="translate(20, 55)">
        {/* Front face */}
        <path d="M 0 15 L 15 8 L 30 15 L 15 22 Z" fill="url(#grad1)" />
        {/* Top face */}
        <path d="M 15 8 L 30 15 L 30 0 L 15 -7 Z" fill="url(#grad1)" opacity="0.6" />
        {/* Side face */}
        <path d="M 0 15 L 0 0 L 15 -7 L 15 8 Z" fill="url(#grad1)" opacity="0.8" />
      </g>
      
      {/* Cube 2 - Middle */}
      <g transform="translate(30, 40)">
        <path d="M 0 12 L 12 6 L 24 12 L 12 18 Z" fill="url(#grad2)" />
        <path d="M 12 6 L 24 12 L 24 0 L 12 -6 Z" fill="url(#grad2)" opacity="0.6" />
        <path d="M 0 12 L 0 0 L 12 -6 L 12 6 Z" fill="url(#grad2)" opacity="0.8" />
      </g>
      
      {/* Cube 3 - Top (Smallest) */}
      <g transform="translate(42, 28)">
        <path d="M 0 10 L 10 5 L 20 10 L 10 15 Z" fill="url(#grad3)" />
        <path d="M 10 5 L 20 10 L 20 0 L 10 -5 Z" fill="url(#grad3)" opacity="0.6" />
        <path d="M 0 10 L 0 0 L 10 -5 L 10 5 Z" fill="url(#grad3)" opacity="0.8" />
      </g>
      
      {/* Plus Signs Between Cubes - Representing Accumulation */}
      <g opacity="0.9">
        <path d="M 52 50 L 56 50 M 54 48 L 54 52" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <path d="M 65 38 L 69 38 M 67 36 L 67 40" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </g>
      
      {/* Rising Arrow Path */}
      <path
        d="M 15 70 Q 35 65, 50 52 T 75 30"
        stroke="white"
        strokeWidth="2.5"
        strokeDasharray="4 3"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      
      {/* Arrow Head */}
      <path
        d="M 75 30 L 70 33 M 75 30 L 73 36"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.8"
      />
      
      {/* Percentage Symbol - Stylized */}
      <g transform="translate(78, 18)">
        <circle cx="0" cy="0" r="2.5" fill="white" opacity="0.9" />
        <line x1="2" y1="2" x2="8" y2="14" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        <circle cx="10" cy="16" r="2.5" fill="white" opacity="0.9" />
      </g>
    </svg>
  );
};

export default ModulPACLogo;
