import React from 'react'

/**
 * High-precision vector Dayaram's logo matching Frame 1.png & OPENING CURTAIN.png:
 * - "Since" label at upper right
 * - Glossy 3D crimson oval with specular top-left highlight & dark lower rim shadow
 * - Gold crescent-ornament + bold white "DAYARAM'S" with soft shadow
 * - Curved "Brand which Shares Happiness" caption below the oval
 */
export default function DayaramLogo({ className = '', showSubtitles = true }) {
  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {showSubtitles && (
        <span
          className="self-end mr-[14%] -mb-[4px] text-[10px] sm:text-[11px] font-medium tracking-tight text-[#1a1510]"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          Since
        </span>
      )}

      <svg
        viewBox="0 0 360 128"
        className="w-[124px] sm:w-[190px] lg:w-[225px] h-auto overflow-visible drop-shadow-[0_4px_8px_rgba(65,10,5,0.22)]"
        role="img"
        aria-label="Dayaram's — Brand which Shares Happiness"
      >
        <defs>
          {/* 3D glossy red oval gradient */}
          <radialGradient id="dayaramOvalGrad" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#E11B1B" />
            <stop offset="48%" stopColor="#B80000" />
            <stop offset="86%" stopColor="#860000" />
            <stop offset="100%" stopColor="#5C000A" />
          </radialGradient>

          {/* Top-left glossy specular sheen */}
          <linearGradient id="dayaramSheen" x1="0%" y1="0%" x2="45%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.58)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>

          {/* Gold crescent gradient */}
          <linearGradient id="dayaramGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE14D" />
            <stop offset="55%" stopColor="#F5BD16" />
            <stop offset="100%" stopColor="#C98A00" />
          </linearGradient>

          <filter id="textDropShadow" x="-10%" y="-15%" width="125%" height="140%">
            <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.6" floodColor="#3A0000" floodOpacity="0.65" />
          </filter>

          {/* Curved path for "Brand which Shares Happiness" */}
          <path id="brandCurvePath" d="M 46,97 Q 180,126 314,97" fill="none" />
        </defs>

        {/* Outer glossy red oval */}
        <ellipse
          cx="180"
          cy="56"
          rx="168"
          ry="49"
          fill="url(#dayaramOvalGrad)"
          stroke="#6A0006"
          strokeWidth="1.5"
        />

        {/* Specular highlight crescent inside upper-left oval */}
        <path
          d="M 32,48 C 44,18 118,10 185,12 C 138,20 75,26 42,56 Z"
          fill="url(#dayaramSheen)"
        />

        {/* Stylized Gold Crescent + White D emblem */}
        <g filter="url(#textDropShadow)">
          {/* Golden ornamental crescent hugging the D */}
          <path
            d="M 65 29 C 43 32 33 50 40 67 C 45 78 55 83 51 90 C 48 94 40 93 38 89 C 43 89 45 84 42 79 C 31 64 29 44 43 31 C 50 25 59 24 66 26 Z"
            fill="url(#dayaramGold)"
          />
          <circle cx="49" cy="48" r="4.5" fill="url(#dayaramGold)" />

          {/* White stylized "D" loop */}
          <path
            d="M 55 31 L 70 31 C 92 31 101 44 101 57 C 101 71 91 83 70 83 L 55 83 L 55 75 L 69 75 C 83 75 91 67 91 57 C 91 47 83 39 69 39 L 55 39 Z"
            fill="#FFFFFF"
          />
          <rect x="61" y="45" width="7" height="24" rx="3" fill="#FFFFFF" />

          {/* Bold "AYARAM'S" lettering */}
          <text
            x="105"
            y="71"
            fill="#FFFFFF"
            fontFamily="var(--font-stats), 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="43"
            letterSpacing="1.8"
          >
            AYARAM’S
          </text>
        </g>

        {showSubtitles && (
          <text
            fill="#9B150E"
            fontSize="13.2"
            fontWeight="600"
            fontFamily="var(--font-display), Georgia, serif"
            letterSpacing="0.35"
          >
            <textPath href="#brandCurvePath" startOffset="50%" textAnchor="middle">
              Brand which Shares Happiness
            </textPath>
          </text>
        )}
      </svg>
    </div>
  )
}

