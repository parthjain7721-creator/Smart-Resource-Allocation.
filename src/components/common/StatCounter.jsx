import { useEffect, useRef, useState } from 'react';

export default function StatCounter({ end, duration = 2000, label, prefix = '', suffix = '', color = 'text-primary' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          animateCount();
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  function animateCount() {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(start + (end - start) * eased));

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  return (
    <div ref={ref} className="text-center">
      <div className={`font-heading font-bold text-3xl md:text-4xl ${color}`}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div className="text-text-muted text-sm mt-1">{label}</div>
    </div>
  );
}
