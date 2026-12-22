'use client';
import { useState } from 'react';
import { services } from '../content/site';
import { Arrow, Bar } from './ui';
import ServiceArt from './ServiceArt';

export default function Services() {
  const [open, setOpen] = useState(0);
  return (
    <section id="services" className="sec">
      <Bar left="Services" right="Select one to explore" />
      <div className="intro">
        <h2>Six ways we move your <em data-burn>business</em> forward.</h2>
        <div className="intro-side">
          <div className="svc-art" data-avatar="20" data-tilt="42" aria-hidden="true" />
          <p>Pick one, or combine them. Most projects mix two or three, planned as one roadmap.</p>
        </div>
      </div>
      <div className="svc-list">
        {services.map((s, i) => {
          const on = open === i;
          return (
            <div key={s.name} className={`svc${on ? ' on' : ''}`}>
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`svc-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                  <span className="svc-name">{s.name}</span>
                  <span className="svc-tag">{s.tag}</span>
                  <span className="svc-sign" aria-hidden="true" />
                </button>
              </h3>
              <div className="svc-body" id={`svc-${i}`} inert={!on}>
                <div>
                  <div className={`svc-panel v${i % 3}`}>
                    <div className="svc-copy">
                      <p>{s.desc}</p>
                      <a className="btn small" href="#contact" onClick={() => dispatchEvent(new CustomEvent('epicdev:service', { detail: s.name }))}>Enquire about this <Arrow /></a>
                    </div>
                    <ul>{s.items.map((d) => <li key={d}>{d}</li>)}</ul>
                    <ServiceArt i={i} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
