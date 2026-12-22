'use client';
import { useEffect, useRef, useState } from 'react';
import { process as steps } from '../content/site';
import { Bar } from './ui';

// Wide screens: the section pins and the steps slide sideways as you scroll.
// Small screens and reduced motion: a normal vertical list.
export default function Process() {
  const wrap = useRef(null), track = useRef(null), line = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const mq = matchMedia('(min-width: 861px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
    let extra = 0, raf = 0;
    const update = () => {
      raf = 0;
      if (!mq.matches) return;
      const p = Math.min(1, Math.max(0, -wrap.current.getBoundingClientRect().top / (extra || 1)));
      track.current.style.transform = `translate3d(${-p * extra}px,0,0)`;
      line.current.style.transform = `scaleX(${p})`;
      setActive(Math.min(steps.length - 1, Math.round(p * (steps.length - 1))));
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    const layout = () => {
      wrap.current.classList.toggle('pin', mq.matches);
      if (mq.matches) {
        extra = Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth);
        wrap.current.style.height = `calc(100vh + ${extra}px)`;
      } else { wrap.current.style.height = ''; track.current.style.transform = ''; }
      update();
    };
    layout();
    document.fonts?.ready.then(() => wrap.current && layout());
    addEventListener('resize', layout);
    addEventListener('scroll', queue, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', layout); removeEventListener('scroll', queue); };
  }, []);
  return (
    <section id="process" className="proc" ref={wrap}>
      <div className="proc-in">
        <div className="gut">
          <Bar left="Working process" />
          <div className="intro">
            <h2>How we <em>work.</em></h2>
            <p>Six stages, each ending with something you can see and sign off before we move on.</p>
          </div>
          <div className="proc-line" aria-hidden="true"><i ref={line} /></div>
        </div>
        <div className="proc-view">
          <ol ref={track}>
            {steps.map((s, i) => (
              <li key={s.name} className={i <= active ? 'done' : ''}>
                <span className="num" aria-hidden="true">{i + 1}</span>
                <h3>{s.name}</h3>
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
