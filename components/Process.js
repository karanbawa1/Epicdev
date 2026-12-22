'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { process as steps } from '../content/site';
import { Bar } from './ui';

gsap.registerPlugin(ScrollTrigger);

// Wide screens: the section pins and the steps slide sideways as you scroll.
// Small screens and reduced motion: a normal vertical list.
export default function Process() {
  const wrap = useRef(null), track = useRef(null), line = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)', () => {
      const el = wrap.current, ol = track.current;
      let extra = 0;
      // Runs before every ScrollTrigger measurement, so the section is always tall enough.
      const layout = () => {
        extra = Math.max(0, ol.scrollWidth - ol.parentElement.clientWidth);
        el.style.height = `calc(100vh + ${extra}px)`;
      };
      el.classList.add('pin');
      layout();
      ScrollTrigger.addEventListener('refreshInit', layout);
      gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true,
          onUpdate: (st) => setActive(Math.round(st.progress * (steps.length - 1))),
        },
      })
        .fromTo(ol, { x: 0 }, { x: () => -extra }, 0)
        .fromTo(line.current, { scaleX: 0 }, { scaleX: 1 }, 0);
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', layout);
        el.classList.remove('pin');
        el.style.height = '';
      };
    });
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh(true));
    return () => { alive = false; mm.revert(); };
  }, []);
  return (
    <section id="process" className="proc" ref={wrap}>
      <div className="proc-in">
        <div className="gut">
          <Bar left="Working process" />
          <div className="intro">
            <h2><span data-burn>How we</span> <em data-coil>work.</em></h2>
            <p>Six stages, each ending with something you can see and sign off before we move on.</p>
          </div>
          <div className="proc-line" aria-hidden="true"><i ref={line} /></div>
        </div>
        <div className="proc-view">
          <ol ref={track}>
            {steps.map((s, i) => (
              <li key={s.name} className={i <= active ? 'done' : ''}>
                <span className="num" aria-hidden="true">{i + 1}</span>
                <h3><span data-burn>{s.name}</span></h3>
                <p>{s.desc}</p>
                <p className="out">You get: <strong>{s.out}</strong></p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
