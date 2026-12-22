import { site } from '../content/site';

export default function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url);
  return (
    <footer>
      <div className="foot-top">
        <nav aria-label="Footer">
          {['Work', 'Services', 'Process', 'About', 'Contact'].map((t) => <a key={t} href={`#${t.toLowerCase()}`}>{t}</a>)}
        </nav>
        {socials.length > 0 && <nav aria-label="Social">{socials.map(([t, u]) => <a key={t} href={u} target="_blank" rel="noopener">{t}</a>)}</nav>}
      </div>
      <div className="wordmark" aria-hidden="true">{site.name}</div>
      <div className="bar"><span>© {new Date().getFullYear()} {site.name}</span><a href="#top">Back to top ↑</a></div>
    </footer>
  );
}
