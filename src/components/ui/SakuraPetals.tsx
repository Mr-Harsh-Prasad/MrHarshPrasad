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

// 12 sparse, cinematic cherry blossom petals across varied depths & speeds
const PETALS: PetalConfig[] = [
  { id: 1, left: '6%', size: 13, color: '#fbcfe8', opacity: 0.58, fallDuration: '19s', swayDuration: '6.5s', tumbleDuration: '7.5s', delay: '-4s', swayDistance: '38px' },
  { id: 2, left: '14%', size: 10, color: '#f9a8d4', opacity: 0.42, fallDuration: '24s', swayDuration: '7.2s', tumbleDuration: '9.0s', delay: '-14s', swayDistance: '28px', blurred: true },
  { id: 3, left: '23%', size: 15, color: '#f472b6', opacity: 0.52, fallDuration: '17s', swayDuration: '5.8s', tumbleDuration: '6.8s', delay: '-9s', swayDistance: '44px' },
  { id: 4, left: '33%', size: 11, color: '#fbcfe8', opacity: 0.65, fallDuration: '21s', swayDuration: '6.9s', tumbleDuration: '8.2s', delay: '-17s', swayDistance: '32px' },
  { id: 5, left: '42%', size: 9, color: '#f9a8d4', opacity: 0.38, fallDuration: '26s', swayDuration: '8.1s', tumbleDuration: '10.2s', delay: '-6s', swayDistance: '24px', blurred: true },
  { id: 6, left: '51%', size: 14, color: '#fbcfe8', opacity: 0.62, fallDuration: '18s', swayDuration: '6.2s', tumbleDuration: '7.1s', delay: '-12s', swayDistance: '40px' },
  { id: 7, left: '60%', size: 12, color: '#f472b6', opacity: 0.48, fallDuration: '22s', swayDuration: '7.4s', tumbleDuration: '8.6s', delay: '-2s', swayDistance: '34px' },
  { id: 8, left: '68%', size: 16, color: '#f9a8d4', opacity: 0.72, fallDuration: '16s', swayDuration: '5.5s', tumbleDuration: '6.4s', delay: '-11s', swayDistance: '46px' },
  { id: 9, left: '76%', size: 10, color: '#fbcfe8', opacity: 0.4, fallDuration: '25s', swayDuration: '7.8s', tumbleDuration: '9.4s', delay: '-19s', swayDistance: '26px', blurred: true },
  { id: 10, left: '84%', size: 13, color: '#f9a8d4', opacity: 0.6, fallDuration: '20s', swayDuration: '6.4s', tumbleDuration: '7.8s', delay: '-7s', swayDistance: '36px' },
  { id: 11, left: '91%', size: 11, color: '#f472b6', opacity: 0.46, fallDuration: '23s', swayDuration: '7.0s', tumbleDuration: '8.4s', delay: '-15s', swayDistance: '30px' },
  { id: 12, left: '96%', size: 14, color: '#fbcfe8', opacity: 0.54, fallDuration: '18.5s', swayDuration: '6.1s', tumbleDuration: '7.3s', delay: '-10s', swayDistance: '38px' },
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
                filter: petal.blurred ? 'blur(1px)' : 'drop-shadow(0 2px 6px rgba(244,114,182,0.18))',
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
