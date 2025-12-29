import React from 'react';

const ModulPACLogo = ({ className = "h-10 w-10" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Circle with Gradient */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="50%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f0fdfa" />
        </linearGradient>
      </defs>
      
      {/* Main Circle */}
      <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" opacity="0.95" />
      
      {/* Growth Chart Lines */}
      <path
        d="M 20 65 L 35 55 L 50 45 L 65 30 L 80 25"
        stroke="url(#arrowGradient)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Data Points */}
      <circle cx="35" cy="55" r="3" fill="white" opacity="0.8" />
      <circle cx="50" cy="45" r="3" fill="white" opacity="0.8" />
      <circle cx="65" cy="30" r="3" fill="white" opacity="0.8" />
      
      {/* Arrow Up */}
      <path
        d="M 80 25 L 75 30 M 80 25 L 80 32"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />
      
      {/* Euro Symbol */}
      <text
        x="25"
        y="78"
        fill="white"
        fontSize="20"
        fontWeight="bold"
        fontFamily="Arial, sans-serif"
      >
        €
      </text>
      
      {/* Percentage Symbol */}
      <text
        x="67"
        y="72"
        fill="white"
        fontSize="16"
        fontWeight="bold"
        fontFamily="Arial, sans-serif"
      >
        %
      </text>
    </svg>
  );
};

export default ModulPACLogo;
