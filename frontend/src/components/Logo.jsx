import React from 'react';

const ModulPACLogo = ({ className = "h-10 w-10" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Hexagonal Modular Growth Pattern */}
      
      {/* Central Hexagon - Core */}
      <polygon 
        points="50,20 65,30 65,50 50,60 35,50 35,30" 
        fill="white" 
        opacity="1"
      />
      
      {/* Growing Hexagons - Representing Accumulation */}
      {/* Left Module */}
      <polygon 
        points="35,50 50,60 50,75 35,85 20,75 20,60" 
        fill="white" 
        opacity="0.75"
      />
      
      {/* Right Module */}
      <polygon 
        points="65,50 80,60 80,75 65,85 50,75 50,60" 
        fill="white" 
        opacity="0.85"
      />
      
      {/* Top Right Extension - Growth */}
      <polygon 
        points="65,30 80,20 95,30 95,45 80,55 65,45" 
        fill="white" 
        opacity="0.6"
      />
      
      {/* Connecting Lines - Network Effect */}
      <line x1="50" y1="40" x2="50" y2="60" stroke="rgba(16,185,129,0.8)" strokeWidth="2" />
      <line x1="42" y1="35" x2="35" y2="50" stroke="rgba(16,185,129,0.6)" strokeWidth="1.5" />
      <line x1="58" y1="35" x2="65" y2="50" stroke="rgba(16,185,129,0.6)" strokeWidth="1.5" />
      
      {/* Growth Spark - Top */}
      <circle cx="50" cy="12" r="4" fill="white" opacity="0.9" />
      <line x1="50" y1="16" x2="50" y2="20" stroke="white" strokeWidth="2" opacity="0.8" />
      
      {/* Mini Sparkles */}
      <circle cx="88" cy="25" r="2" fill="white" opacity="0.7" />
      <circle cx="12" cy="65" r="2" fill="white" opacity="0.5" />
      <circle cx="75" cy="90" r="1.5" fill="white" opacity="0.6" />
    </svg>
  );
};

export default ModulPACLogo;
