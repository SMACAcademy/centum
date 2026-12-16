'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { texToHtml } from './Math';
import './ScrollMath.css';

type Fade = 'start' | 'end' | 'start end' | undefined;

/**
 * A display formula that says when it is wider than its box (plan Phase A, W4 Task 3). A wide one fades at the edge
 * that hides more of it, and becomes a labelled tab stop, so keyboard users can scroll it with the arrow keys and
 * screen readers hear that it scrolls. A formula that fits is drawn exactly like <Math display />.
 */
export function ScrollMath({ tex }: { tex: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [shape, setShape] = useState<{ wide: boolean; fade: Fade }>({ wide: false, fade: undefined });
  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const wide = el.scrollWidth > el.clientWidth + 1;
    const start = wide && el.scrollLeft > 1;
    const end = wide && el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    const fade: Fade = start && end ? 'start end' : start ? 'start' : end ? 'end' : undefined;
    setShape((s) => (s.wide === wide && s.fade === fade ? s : { wide, fade }));
  }, []);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    measure();
    // KaTeX's fonts can arrive after the first measure and widen the formula without resizing its box.
    let live = true;
    void document.fonts?.ready.then(() => {
      if (live) measure();
    });
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => {
        live = false;
        window.removeEventListener('resize', measure);
      };
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [tex, measure]);
  return (
    <span
      ref={box}
      className="math-display math-scroll"
      onScroll={measure}
      {...(shape.wide ? { tabIndex: 0, role: 'group', 'aria-label': 'formula, scrolls sideways' } : {})}
      {...(shape.fade ? { 'data-fade': shape.fade } : {})}
      dangerouslySetInnerHTML={{ __html: texToHtml(tex, true) }}
    />
  );
}
