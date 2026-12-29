import { useEffect, useRef } from 'react';

export interface TestimonialImage {
  id: string;
  src: string;
  alt: string;
}

interface TestimonialsMarqueeProps {
  title: string;
  images: TestimonialImage[];
}

export function TestimonialsMarquee({
  title,
  images,
}: TestimonialsMarqueeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstGroupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const firstGroup = firstGroupRef.current;
    if (!track || !firstGroup || images.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    const speedPxPerSec = 55;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const groupWidth = firstGroup.getBoundingClientRect().width;
      if (groupWidth > 0) {
        offset += speedPxPerSec * dt;
        if (offset >= groupWidth) {
          offset -= groupWidth;
        }
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [images.length]);

  if (images.length === 0) return null;

  return (
    <section aria-labelledby="testimonials-heading" className="w-full">
      <h2
        id="testimonials-heading"
        className="px-5 text-center text-[20px] font-bold leading-tight tracking-tight text-white"
      >
        {title}
      </h2>

      <div className="pointer-events-none relative mt-4 w-full select-none overflow-hidden">
        <div ref={trackRef} className="flex w-max flex-nowrap will-change-transform">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              ref={dupIndex === 0 ? firstGroupRef : undefined}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 flex-nowrap gap-3 pr-3"
            >
              {images.map((item) => (
                <figure
                  key={`${dupIndex}-${item.id}`}
                  className="aspect-[25/29] w-[248px] shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_10px_28px_rgba(0,0,0,0.4)] ring-1 ring-white/10"
                >
                  <img
                    src={item.src}
                    alt={dupIndex === 0 ? item.alt : ''}
                    width={540}
                    height={1170}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="block h-full w-full object-cover object-top"
                  />
                </figure>
              ))}
            </div>
          ))}
        </div>

        {/* Bordas suaves para entrada e saída contínua */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#141414] to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#141414] to-transparent"
        />
      </div>
    </section>
  );
}
