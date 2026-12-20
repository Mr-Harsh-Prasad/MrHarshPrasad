import React from 'react';

interface PetalConfig {
  id: number;
  left: string;
  size: number;
  color: string;
  opacity: number;
  fallDuration: string;
  swayDuration: string;
  tumbleDuration: string;
  delay: string;
  swayDistance: string;
  blurred?: boolean;
}

// 9 whisper-light petals: varied depth, long slow falls, wide gentle sways.
// Sizes stay tiny (5-10px) so they read as blossom, never as leaves.
const PETALS: PetalConfig[] = [
  { id: 1, left: '7%', size: 8, color: '#fbcfe8', opacity: 0.4, fallDuration: '34s', swayDuration: '11s', tumbleDuration: '14s', delay: '-6s', swayDistance: '26px' },
  { id: 2, left: '16%', size: 6, color: '#f9a8d4', opacity: 0.3, fallDuration: '41s', swayDuration: '13s', tumbleDuration: '17s', delay: '-22s', swayDistance: '18px', blurred: true },
  { id: 3, left: '27%', size: 9, color: '#f472b6', opacity: 0.36, fallDuration: '31s', swayDuration: '10s', tumbleDuration: '12s', delay: '-14s', swayDistance: '30px' },
  { id: 4, left: '38%', size: 7, color: '#fbcfe8', opacity: 0.44, fallDuration: '37s', swayDuration: '12s', tumbleDuration: '15s', delay: '-27s', swayDistance: '22px' },
  { id: 5, left: '49%', size: 5, color: '#f9a8d4', opacity: 0.26, fallDuration: '46s', swayDuration: '15s', tumbleDuration: '19s', delay: '-9s', swayDistance: '16px', blurred: true },
  { id: 6, left: '61%', size: 8, color: '#fbcfe8', opacity: 0.38, fallDuration: '33s', swayDuration: '10.5s', tumbleDuration: '13s', delay: '-19s', swayDistance: '28px' },
  { id: 7, left: '72%', size: 7, color: '#f472b6', opacity: 0.32, fallDuration: '39s', swayDuration: '12.5s', tumbleDuration: '16s', delay: '-3s', swayDistance: '20px', blurred: true },
  { id: 8, left: '83%', size: 10, color: '#f9a8d4', opacity: 0.42, fallDuration: '29s', swayDuration: '9.5s', tumbleDuration: '11s', delay: '-31s', swayDistance: '32px' },
  { id: 9, left: '93%', size: 6, color: '#fbcfe8', opacity: 0.28, fallDuration: '44s', swayDuration: '14s', tumbleDuration: '18s', delay: '-12s', swayDistance: '18px', blurred: true },
];

export default function SakuraPetals() {
  return (
    <div
      aria-hidden="true"
      className="sakura-layer fixed inset-0 pointer-events-none z-40 overflow-hidden"
    >
      {PETALS.map((petal) => (
        <div
          key={petal.id}
          className="sakura-petal-track"
          style={
            {
              left: petal.left,
              animationDuration: petal.fallDuration,
              animationDelay: petal.delay,
              '--sway-x': petal.swayDistance,
            } as React.CSSProperties
          }
        >
          <div
            className="sakura-petal-sway"
            style={{
              animationDuration: petal.swayDuration,
              animationDelay: petal.delay,
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width={petal.size}
              height={petal.size}
              className="sakura-petal-tumble"
              style={{
                opacity: petal.opacity,
                filter: petal.blurred ? 'blur(1.6px)' : 'drop-shadow(0 1px 4px rgba(244,114,182,0.12))',
                animationDuration: petal.tumbleDuration,
                animationDelay: petal.delay,
              }}
            >
              <path
                d="M12 2C15.8 5.2 19.5 10.1 18.6 15.2C17.8 19.3 14.9 21.8 12 22C9.1 21.8 6.2 19.3 5.4 15.2C4.5 10.1 8.2 5.2 12 2Z"
                fill={petal.color}
              />
              <path
                d="M12 3.4C11.4 5.2 10.8 6.8 12 8.2C13.2 6.8 12.6 5.2 12 3.4Z"
                fill="rgba(255,255,255,0.35)"
              />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
