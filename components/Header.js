'use client';
import { useEffect, useRef, useState } from 'react';
import { site } from '../content/site';
import { Arrow } from './ui';

const links = [['Work', '#work'], ['Services', '#services'], ['Process', '#process'], ['About', '#about']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    const wide = matchMedia('(min-width: 861px)');
    const close = () => setOpen(false);
    addEventListener('keydown', key);
    wide.addEventListener('change', close);
    document.documentElement.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); wide.removeEventListener('change', close); document.documentElement.style.overflow = ''; };
  }, [open]);
  return (
    <header className={`head${open ? ' open' : ''}`}>
      <a className="logo" href="#top" onClick={() => setOpen(false)}><i aria-hidden="true" />{site.name}</a>
      <nav id="menu" aria-label="Primary">
        {links.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
        <a className="menu-cta" href="#contact" onClick={() => setOpen(false)}>Start a project</a>
      </nav>
      <a className="btn small head-cta" href="#contact">Start a project <Arrow up /></a>
      <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    </header>
  );
}
