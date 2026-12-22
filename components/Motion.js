'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// Smooth scrolling (Lenis) and the scroll reveals (GSAP). Off under prefers-reduced-motion.
// The sideways section has its own ScrollTrigger in Process.js.
export default function Motion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Wheel and trackpad only: touch keeps its native scrolling.
      // While the mobile menu is open the page is locked, so ignore the wheel.
      const lenis = new Lenis({ anchors: true, virtualScroll: () => document.documentElement.style.overflow !== 'hidden' });
      const tick = (time) => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      gsap.fromTo('.w', { opacity: 0.28 }, {
        opacity: 1, ease: 'none', stagger: 0.3,
        scrollTrigger: { trigger: '.lead', start: 'top 95%', end: 'bottom 85%', scrub: true },
      });

      gsap.set('.rise', { opacity: 0, y: 36 });
      ScrollTrigger.batch('.rise', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, clearProps: 'opacity,transform' }),
      });

      gsap.utils.toArray('.shot.wide').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(18% 14%)' }, {
        clipPath: 'inset(0% 0%)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'center 60%', scrub: true },
      }));

      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });

    // Opening a service changes the page height, so trigger positions need measuring again.
    let timer, height = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(true), 200);
    });
    ro.observe(document.body);

    return () => { clearTimeout(timer); ro.disconnect(); mm.revert(); };
  }, []);
  return null;
}
