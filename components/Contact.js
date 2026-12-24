'use client';
import { useEffect, useState } from 'react';
import { services, site } from '../content/site';
import { Arrow, Bar, Fill, Instagram, has } from './ui';

export default function Contact() {
  const [picked, setPicked] = useState([]);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | failed | unset

  useEffect(() => {
    const pick = (e) => setPicked((p) => (p.includes(e.detail) ? p : [...p, e.detail]));
    addEventListener('epicdev:service', pick);
    return () => removeEventListener('epicdev:service', pick);
  }, []);
  const toggle = (n) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget, data = Object.fromEntries(new FormData(form));
    if (data.website) return; // hidden field that only bots fill in
    delete data.website;
    const err = {};
    if (!data.name.trim()) err.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(data.email)) err.email = 'Enter an email like name@company.com.';
    if (!data.message.trim()) err.message = 'Tell us a little about the project.';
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
      form.reset(); setPicked([]); setState('sent');
    } catch { setState('failed'); }
  }

  const note = {
    sent: 'Thanks, your enquiry has been sent. We’ll reply by email.',
    failed: `That didn’t send. Please try again${site.email ? `, or email ${site.email}` : ''}.`,
    unset: 'Nothing was sent: this form isn’t connected to an inbox yet.',
  }[state];
  const field = (name) => ({ name, id: `f-${name}`, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `e-${name}` : undefined });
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
        <form onSubmit={submit} noValidate>
          <div className="two">
            <div className="field"><label htmlFor="f-name">Your name</label><input {...field('name')} type="text" autoComplete="name" />{error('name')}</div>
            <div className="field"><label htmlFor="f-email">Email</label><input {...field('email')} type="email" autoComplete="email" />{error('email')}</div>
          </div>
          <fieldset>
            <legend><span data-burn>What do you need?</span></legend>
            {services.map((s) => <button key={s.name} type="button" className="chip" aria-pressed={picked.includes(s.name)} onClick={() => toggle(s.name)}>{s.name}</button>)}
          </fieldset>
          <div className="field"><label htmlFor="f-message">About the project</label><textarea data-lenis-prevent {...field('message')} rows={4} placeholder="Goals, timeline, anything we should know" />{error('message')}</div>
          <div className="hp" aria-hidden="true"><label htmlFor="f-website">Leave this empty</label><input id="f-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <button type="submit" className="btn" data-burn disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'} <Arrow /></button>
          <p className={`note ${state}`} role="status">{note}</p>
        </form>
      </div>
    </section>
  );
}
