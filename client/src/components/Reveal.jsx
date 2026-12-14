import { useEffect, useRef, useState } from 'react';

export default function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenState = {
    up: 'translate-y-7 scale-[0.985] opacity-0 blur-[3px]',
    down: '-translate-y-7 scale-[0.985] opacity-0 blur-[3px]',
    left: 'translate-x-8 scale-[0.985] opacity-0 blur-[3px]',
    right: '-translate-x-8 scale-[0.985] opacity-0 blur-[3px]',
    scale: 'scale-[0.94] opacity-0 blur-[4px]',
  }[direction] || 'translate-y-7 scale-[0.985] opacity-0 blur-[3px]';

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-[transform,opacity,filter] duration-[850ms] ${
        visible
          ? 'translate-y-0 translate-x-0 scale-100 opacity-100 blur-0'
          : hiddenState
      } ${className}`}
    >
      {children}
    </div>
  );
}
