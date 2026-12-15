'use client';

import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

/**
 * Aparición suave al hacer scroll, con IntersectionObserver + CSS (sin librerías).
 * Respeta "reducir movimiento" del sistema (ver .reveal en globals.css).
 */
export function Reveal({
  children,
  as: Tag = 'div',
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
  align?: 'center' | 'left';
}) {
  return (
    <Reveal
      className={`max-w-2xl space-y-3 ${align === 'center' ? 'mx-auto text-center' : ''}`}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="text-h2 font-extrabold text-ink">
        {title}
      </h2>
      {description && <p className="text-lead text-ink-muted">{description}</p>}
    </Reveal>
  );
}
