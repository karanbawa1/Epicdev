import { projects } from '../content/site';
import { Arrow, Bar, Fill, has } from './ui';

function Shot({ src, alt, label, className }) {
  if (!has(src)) return null;
  return <div className={`shot ${className}`}>{src ? <img src={src} alt={alt} loading="lazy" /> : <Fill label={label} />}</div>;
}

export default function Work() {
  const [p, ...rest] = projects;
  const facts = [['Project', p.sector], ['Category', p.category], ['Services', p.services, 'what you did'], ['Technologies', p.technologies, 'tools used'], ['Year', p.year, 'year']];
  const story = [['The problem', p.problem, 'what wasn’t working before'], ['The solution', p.solution, 'what you built and how it helps'], ['Design approach', p.approach, 'how the brand shaped the design']];
  return (
    <section id="work" className="sec">
      <Bar left="Selected work" right="Featured case" />
      <h2><span data-burn>One project,</span> <em data-coil data-burn>in full.</em></h2>
      <article className="case">
        <Shot className="wide" src={p.images.home} alt={`${p.name} website homepage`} label={`${p.name} homepage screenshot`} />
        <h3 className="case-name">{p.name}</h3>
        <div className="case-grid">
          <div>
            <dl>{facts.filter((f) => has(f[1])).map(([k, v, l]) => <div key={k}><dt>{k}</dt><dd><Fill value={v} label={l} /></dd></div>)}</dl>
            <a className="btn small" data-coil data-burn href={p.url} target="_blank" rel="noopener">Visit {new URL(p.url).hostname} <Arrow up /></a>
          </div>
          <div className="case-main">
            <p className="big">{p.overview}</p>
            <div className="case-story">
              {story.filter((s) => has(s[1])).map(([k, v, l]) => <div key={k}><h4 className="label">{k}</h4><p><Fill value={v} label={l} /></p></div>)}
            </div>
            <div className="shots">
              <Shot className="land" src={p.images.product} alt={`${p.name} product page`} label="product page screenshot" />
              <Shot className="port" src={p.images.mobile} alt={`${p.name} on a phone`} label="mobile screenshot" />
            </div>
          </div>
        </div>
      </article>
      {rest.length > 0 && (
        <ul className="more">
          {rest.map((r) => <li key={r.name}><a href={r.url} target="_blank" rel="noopener">{r.images.home && <img src={r.images.home} alt="" loading="lazy" />}<span className="label">{r.category}</span><span className="more-name">{r.name}</span><span>{r.overview}</span></a></li>)}
        </ul>
      )}
    </section>
  );
}
