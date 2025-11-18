
import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = '' }) => (
    <svg
        viewBox="0 0 200 200"
        className={`h-12 w-auto ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Tickit Logo"
        fill="currentColor"
    >
        {/* Main Circle */}
        <circle cx="100" cy="90" r="65" fill="none" stroke="currentColor" strokeWidth="4" />

        {/* Text */}
        <text
            x="100"
            y="100"
            fontFamily="Inter, sans-serif"
            fontSize="40"
            fontWeight="bold"
            fill="currentColor"
            textAnchor="middle"
            letterSpacing="-1"
        >
            Tickit
        </text>

        {/* Smile Line inside circle */}
        <path
            d="M 70 115 Q 100 135 130 115"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
        />

        {/* Thick Bottom Arc */}
        <path
            d="M 25 110 A 85 85 0 0 0 175 110"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
        />
    </svg>
);

export default Logo;
