'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// three.js is loaded in its own chunk, only on the client, after the page is idle.
const CoinLogo3D = dynamic(() => import('./CoinLogo3D'), { ssr: false });

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Round brand emblem that upgrades into a slowly spinning two-sided coin
 * (logo on the front, ₹10 coin on the back). The static logo is always rendered
 * first, and remains as the fallback for reduced motion, no WebGL, or load errors.
 */
export function CoinLogo({
  pixels,
  priority = false,
  alt,
}: {
  pixels: number;
  priority?: boolean;
  alt: string;
}) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  // Decide whether to mount the 3D coin at all.
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!supportsWebGL()) return;

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const start = () => {
      if (motion.matches) return;
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(() => setEnabled(true), { timeout: 2500 });
      } else {
        timeoutId = setTimeout(() => setEnabled(true), 1200);
      }
    };
    const onMotionChange = () => {
      if (motion.matches) {
        setEnabled(false);
        setReady(false);
      } else {
        start();
      }
    };

    start();
    motion.addEventListener('change', onMotionChange);
    return () => {
      motion.removeEventListener('change', onMotionChange);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, []);

  // Pause the render loop while the emblem is off-screen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !enabled) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin: '100px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);

  const show3D = enabled && !failed;

  return (
    <span ref={wrapperRef} className="relative block h-full w-full">
      <Image
        src="/logo.png"
        alt={alt}
        width={pixels}
        height={pixels}
        priority={priority}
        className={cn(
          'h-full w-full object-contain transition-opacity duration-300',
          show3D && ready && 'opacity-0',
        )}
      />
      {show3D && (
        <CoinLogo3D
          active={onScreen}
          onReady={handleReady}
          onError={handleError}
          className={cn(
            'transition-opacity duration-300',
            ready ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </span>
  );
}
