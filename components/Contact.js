'use client';
import { useEffect, useRef, useState } from 'react';
import { services, site } from '../content/site';
import { Arrow, Bar, Fill, Instagram, has } from './ui';

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
const required = { name: (v) => v.trim() !== '', email: isEmail, message: (v) => v.trim() !== '' };

export default function Contact() {
  const [picked, setPicked] = useState([]);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState({}); // required boxes that are filled in
  const [state, setState] = useState('idle'); // idle | sending | sent | failed | unset

  useEffect(() => {
    const pick = (e) => setPicked((p) => (p.includes(e.detail) ? p : [...p, e.detail]));
    addEventListener('epicdev:service', pick);
    return () => removeEventListener('epicdev:service', pick);
  }, []);
  // Sent: show the thank-you panel and call the dragon to it (components/avatarScene.js)
  const panel = useRef(null), form = useRef(null);
  useEffect(() => {
    if (state !== 'sent') return;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, narrow = matchMedia('(max-width:860px)').matches;
    panel.current.focus({ preventScroll: true });
    panel.current.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: narrow ? 'end' : 'center' });
    dispatchEvent(new CustomEvent('epicdev:sent', { detail: panel.current.querySelector('[data-keep]') }));
  }, [state]);
  function again() {
    setState('idle');
    requestAnimationFrame(() => form.current.elements.name.focus());
  }
  const toggle = (n) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));

  function typed({ target: { name, value } }) {
    if (!required[name]) return;
    const ok = required[name](value);
    setDone((d) => ({ ...d, [name]: ok }));
    if (ok) setErrors((p) => ({ ...p, [name]: undefined }));
    if (state !== 'sending') setState('idle');
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget, data = Object.fromEntries(new FormData(form));
    if (data.website) return; // hidden field that only bots fill in
    delete data.website;
    const err = {};
    if (!required.name(data.name)) err.name = 'Enter your name.';
    if (!required.email(data.email)) err.email = 'Enter an email like name@company.com.';
    if (!required.message(data.message)) err.message = 'Tell us a little about the project.';
    setErrors(err);
    const first = Object.keys(err)[0];
    if (first) return form.elements[first].focus();
    if (!site.formEndpoint) return setState('unset');
    setState('sending');
    try {
      const res = await fetch(site.formEndpoint, {
        method: 'POST',
        // Sent as plain text on purpose: Google Apps Script cannot answer the check browsers make before sending JSON
        body: JSON.stringify({ ...data, services: picked.join(', ') }),
      });
      if (!(await res.json()).ok) throw new Error('Not saved');
      form.reset(); setPicked([]); setDone({}); setState('sent');
    } catch { setState('failed'); }
  }

  const note = {
    failed: `That didn’t send. Please try again${site.email ? `, or email ${site.email}` : ''}.`,
    unset: 'Nothing was sent: this form isn’t connected to an inbox yet.',
  }[state];
  const field = (name) => ({ name, id: `f-${name}`, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `e-${name}` : undefined });
  const count = Object.values(done).filter(Boolean).length, total = Object.keys(required).length;
  const error = (name) => errors[name] && <span className="err" id={`e-${name}`}>{errors[name]}</span>;

  return (
    <section id="contact" className="sec contact">
      <Bar left="Contact" />
      <div className="contact-grid">
        <div className="contact-side">
          <h2>Let’s <em>talk.</em></h2>
          <p>Tell us what you’re building. {site.founder} will reply to you directly.</p>
          {has(site.email) && <p className="reach">{site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <Fill label="email" />}</p>}
          {has(site.phone) && <p>{site.phone ? <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a> : <Fill label="phone or WhatsApp" />}</p>}
          {site.socials.Instagram && <a className="btn ghost insta" href={site.socials.Instagram} target="_blank" rel="noopener"><Instagram /> Follow on Instagram</a>}
          <div className="contact-art" aria-hidden="true"><div data-avatar="-48" data-tilt="3" data-cut="0.34" data-focus="1" /></div>
        </div>
        <form ref={form} className={state === 'sent' ? 'is-sent' : undefined} onSubmit={submit} onInput={typed} noValidate>
          {state === 'sent' && (
            <div className="sent" ref={panel} tabIndex={-1} role="group" aria-labelledby="sent-note">
              <span className="sent-word"><span data-coil data-burn data-keep>Sent</span></span>
              <p id="sent-note">Thanks, your enquiry has been sent. We’ll reply by email.</p>
              <button type="button" className="btn ghost" onClick={again}>Send another</button>
            </div>
          )}
          <div className="sheet" inert={state === 'sent'}>
          <div className="form-head"><span>Project enquiry</span><span>{count} of {total} filled in</span><i style={{ transform: `scaleX(${count / total})` }} /></div>
          <div className="two">
            <div className="field" data-done={done.name || undefined}><label htmlFor="f-name">Your name</label><input {...field('name')} type="text" autoComplete="name" />{error('name')}</div>
            <div className="field" data-done={done.email || undefined}><label htmlFor="f-email">Email</label><input {...field('email')} type="email" autoComplete="email" />{error('email')}</div>
          </div>
          <div className="picks">
            <fieldset>
              <legend><span data-burn>What do you need?</span> <small>Pick any</small></legend>
              {services.map((s) => <button key={s.name} type="button" className="chip" aria-pressed={picked.includes(s.name)} onClick={() => toggle(s.name)}>{s.name}</button>)}
            </fieldset>
          </div>
          <div className="field" data-done={done.message || undefined}><label htmlFor="f-message">About the project</label><textarea data-lenis-prevent {...field('message')} rows={4} placeholder="Goals, timeline, anything we should know" />{error('message')}</div>
          <div className="hp" aria-hidden="true"><label htmlFor="f-website">Leave this empty</label><input id="f-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="form-foot">
            <p className={`note ${state}`} role="status">{note}</p>
            <button type="submit" className="btn" data-burn disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'} <Arrow /></button>
          </div>
          </div>
        </form>
      </div>
    </section>
  );
}
