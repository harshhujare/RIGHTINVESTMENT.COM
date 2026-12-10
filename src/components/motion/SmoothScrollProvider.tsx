'use client';

import * as React from 'react';
import { usePathname } from '@/i18n/navigation';
import { getGsapWithScrollTrigger } from '@/lib/gsap';

/**
 * Smooth scrolling has been removed: native, instant scrolling is used.
 * This provider only resets scroll position and refreshes ScrollTrigger
 * on route changes (the CSS `scroll-padding-top` handles hash offsets).
 */
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const { ScrollTrigger } = getGsapWithScrollTrigger();

    const hash = window.location.hash;
    const destEl = hash ? document.getElementById(hash.slice(1)) : null;
    if (destEl) {
      destEl.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    } else if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return <>{children}</>;
}
