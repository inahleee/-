import React, { useState, useEffect, useRef } from 'react';

interface CounterProps {
  target: number;
  duration?: number; // duration in ms
  suffix?: string;
  className?: string;
}

export default function Counter({ target, duration = 1500, suffix = '', className = '' }: CounterProps) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let startTimestamp: number | null = null;
          
          const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // Easing function: outQuad
            const easedProgress = progress * (2 - progress);
            
            const currentCount = Math.floor(easedProgress * target);
            setCount(currentCount);
            
            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              setCount(target);
            }
          };
          
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [target, duration]);

  // Format with comma
  const formattedCount = count.toLocaleString('ko-KR');

  return (
    <span ref={elementRef} className={`font-mono transition-all duration-300 ${className}`}>
      {formattedCount}
      {suffix}
    </span>
  );
}
