'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type SplitMode = 'words' | 'chars';

interface SplitTextProps {
  /** The copy to split and animate. */
  text: string;
  /** Element to render — defaults to a span so it can nest inside any heading. */
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
  className?: string;
  /** Split granularity. */
  mode?: SplitMode;
  /** 'mount' plays on load, 'scroll' plays when scrolled into view. */
  play?: 'mount' | 'scroll';
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Direction the glyphs travel from. */
  from?: 'below' | 'above';
  style?: React.CSSProperties;
}

/**
 * SplitText — dependency-free masked text reveal.
 *
 * Each word is wrapped in an `overflow: hidden` mask with an inner span that
 * GSAP animates out of the mask (plus a 3D rotate + blur), giving the
 * editorial "type snapping into place" feel without GSAP's premium plugin.
 *
 * The full string is exposed through `aria-label` and the visual spans are
 * aria-hidden, so screen readers read one clean sentence.
 */
export default function SplitText({
  text,
  as: Tag = 'span',
  className = '',
  mode = 'words',
  play = 'mount',
  delay = 0,
  stagger = 0.05,
  duration = 1,
  from = 'below',
  style,
}: SplitTextProps) {
  const rootRef = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const glyphs =
        mode === 'chars'
          ? root.querySelectorAll<HTMLElement>('.split-char')
          : root.querySelectorAll<HTMLElement>('.split-inner');

      const yFrom = from === 'below' ? 118 : -118;

      const tween = gsap.fromTo(
        glyphs,
        {
          yPercent: yFrom,
          opacity: 0,
          rotateX: from === 'below' ? -52 : 52,
          filter: 'blur(10px)',
        },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          filter: 'blur(0px)',
          duration,
          delay,
          ease: 'expo.out',
          stagger,
          paused: play === 'scroll',
        }
      );

      if (play === 'scroll') {
        ScrollTrigger.create({
          trigger: root,
          start: 'top 88%',
          once: true,
          onEnter: () => tween.play(),
        });
      }
    }, root);

    return () => ctx.revert();
  }, [text, mode, play, delay, stagger, duration, from]);

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={rootRef as any}
      className={className}
      aria-label={text}
      style={{ perspective: 900, ...style }}
    >
      {words.map((word, wordIndex) => (
        <span className="split-word" key={`${word}-${wordIndex}`} aria-hidden="true">
          {mode === 'chars' ? (
            <span className="split-inner">
              {Array.from(word).map((char, charIndex) => (
                <span className="split-char" key={`${char}-${charIndex}`}>
                  {char}
                </span>
              ))}
            </span>
          ) : (
            <span className="split-inner">{word}</span>
          )}
          {wordIndex < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
