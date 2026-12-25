"use client";

import { useId } from "react";

/** Vermilion artist's seal — the brand mark. */
export default function Hanko({
  className,
  char = "H",
}: {
  className?: string;
  char?: string;
}) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <span className={`hanko ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: "block" }}>
        <defs>
          <filter id={`seal-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <radialGradient id={`sealFill-${uid}`} cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#e4523b" />
            <stop offset="55%" stopColor="#d6412c" />
            <stop offset="100%" stopColor="#b8321f" />
          </radialGradient>
        </defs>
        <g filter={`url(#seal-${uid})`}>
          <rect x="5" y="5" width="90" height="90" rx="17" fill={`url(#sealFill-${uid})`} />
          <rect
            x="11.5"
            y="11.5"
            width="77"
            height="77"
            rx="11.5"
            fill="none"
            stroke="rgba(250,246,238,0.72)"
            strokeWidth="2"
          />
          <text
            x="50"
            y="70"
            textAnchor="middle"
            fill="#faf6ee"
            style={{
              fontFamily: "var(--font-display), Georgia, serif",
              fontSize: char.length > 1 ? 40 : 58,
              fontWeight: 400,
            }}
          >
            {char}
          </text>
          {/* tiny blossom */}
          <g transform="translate(71 71)" fill="#faf6ee" opacity="0.9">
            <circle cx="0" cy="-5.4" r="2.6" />
            <circle cx="5.1" cy="-1.7" r="2.6" />
            <circle cx="3.2" cy="4.4" r="2.6" />
            <circle cx="-3.2" cy="4.4" r="2.6" />
            <circle cx="-5.1" cy="-1.7" r="2.6" />
            <circle cx="0" cy="0" r="1.6" fill="#d6412c" />
          </g>
        </g>
      </svg>
    </span>
  );
}
