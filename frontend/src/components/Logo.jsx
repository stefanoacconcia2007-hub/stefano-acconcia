import React from 'react';

const ModulPACLogo = ({ className = "h-10 w-10" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Stacked Coins - Representing Capital Accumulation */}
      
      {/* Bottom coin stack (tallest - final capital) */}
      <ellipse cx="75" cy="75" rx="18" ry="6" fill="white" opacity="0.5" />
      <rect x="57" y="45" width="36" height="30" fill="white" opacity="0.5" />
      <ellipse cx="75" cy="45" rx="18" ry="6" fill="white" opacity="0.95" />
      {/* Euro symbol on top coin */}
      <text x="75" y="49" textAnchor="middle" fill="rgba(16,185,129,0.9)" fontSize="12" fontWeight="bold">€</text>
      
      {/* Middle coin stack */}
      <ellipse cx="45" cy="80" rx="15" ry="5" fill="white" opacity="0.4" />
      <rect x="30" y="60" width="30" height="20" fill="white" opacity="0.4" />
      <ellipse cx="45" cy="60" rx="15" ry="5" fill="white" opacity="0.85" />
      <text x="45" y="64" textAnchor="middle" fill="rgba(16,185,129,0.8)" fontSize="10" fontWeight="bold">€</text>
      
      {/* Small coin stack (starting investment) */}
      <ellipse cx="20" cy="82" rx="12" ry="4" fill="white" opacity="0.3" />
      <rect x="8" y="72" width="24" height="10" fill="white" opacity="0.3" />
      <ellipse cx="20" cy="72" rx="12" ry="4" fill="white" opacity="0.75" />
      <text x="20" y="75" textAnchor="middle" fill="rgba(16,185,129,0.7)" fontSize="8" fontWeight="bold">€</text>
      
      {/* Growth Arrow */}
      <path
        d="M 12 68 L 40 52 L 70 38"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.9"
      />
      
      {/* Arrow Head */}
      <polygon 
        points="70,38 62,35 64,43" 
        fill="white" 
        opacity="0.9"
      />
      
      {/* Plus signs - monthly contributions */}
      <g opacity="0.8">
        <text x="28" y="58" fill="white" fontSize="10" fontWeight="bold">+</text>
        <text x="55" y="42" fill="white" fontSize="10" fontWeight="bold">+</text>
      </g>
      
      {/* Interest sparkle */}
      <circle cx="82" cy="32" r="3" fill="white" opacity="0.9" />
      <path d="M 82 26 L 82 29 M 82 35 L 82 38 M 76 32 L 79 32 M 85 32 L 88 32" 
            stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};

export default ModulPACLogo;
