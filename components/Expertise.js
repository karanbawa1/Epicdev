'use client';
import { useState } from 'react';
import { expertise, showPlaceholders, toolsConfirmed } from '../content/site';
import { Bar } from './ui';

export default function Expertise() {
  const [on, setOn] = useState(0);
  const n = expertise.length, len = 2 * Math.PI * 170;
  return (
    <section id="expertise" className="sec">
      <Bar left="Expertise and technologies" />
      <div className="exp">
        <div>
          <h2>The full stack, <em>from <span data-coil>pixel</span> to <span data-burn>pipeline.</span></em></h2>
          <div className="exp-list">
            {expertise.map((e, i) => (
              <button key={e.name} type="button" aria-pressed={on === i} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
                <span>{e.name}</span><span>{e.tools}</span>
              </button>
            ))}
          </div>
          {!toolsConfirmed && showPlaceholders && <span className="todo">To confirm: keep only the tools you use</span>}
        </div>
        <svg className="ring" viewBox="0 0 400 400" aria-hidden="true">
          <g className="ring-turn" style={{ transform: `rotate(${(-360 / n) * on}deg)` }}>
            {expertise.map((e, i) => (
              <circle key={e.name} cx="200" cy="200" r="170" fill="none" strokeWidth="28" className={on === i ? 'on' : ''}
                strokeDasharray={`${len / n - 6} ${len}`} transform={`rotate(${(360 / n) * i - 90 - 180 / n + 1} 200 200)`} />
            ))}
          </g>
          <circle cx="200" cy="200" r="118" className="thin" />
          <path d="M200 66v22" className="tick" />
          <text x="200" y="211" textAnchor="middle">{expertise[on].short}</text>
        </svg>
      </div>
    </section>
  );
}
