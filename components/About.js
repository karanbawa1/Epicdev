import { site } from '../content/site';
import { Arrow, Bar, Fill, has } from './ui';

const lead = 'We build where *design,* technology and business strategy meet. Every pixel has a job, and every page earns its place.';
const cols = [
  ['What we do', 'Websites, custom web applications and digital marketing for businesses that need more than a template. Strategy, design, build and growth under one roof.'],
  ['Our approach', 'We start with the business problem, not the layout. Research shapes the structure, design shapes the experience, and clean code keeps it fast and findable.'],
  ['Philosophy', 'Good looks get attention. Good systems keep it. We design for how a site performs a year after launch, not only on launch day.'],
];

export default function About() {
  return (
    <section id="about" className="sec">
      <Bar left="About EPICDEV" right="Design × Technology × Strategy" />
      <div className="about-art" aria-hidden="true"><div data-avatar="-78" data-tilt="4" data-cut="0.44" data-focus="1" /></div>
      <h2 className="lead">
        {lead.split(' ').map((w, i) => {
          const it = w.startsWith('*');
          return <span key={i}><span className="w" style={{ '--i': i }}>{it ? <em data-burn>{w.replace(/\*/g, '')}</em> : ['business', 'pixel'].includes(w) ? <span data-burn>{w}</span> : w}</span>{' '}</span>;
        })}
      </h2>
      <div className="cols">
        {cols.map(([t, d]) => <div key={t} className="rise"><h3 className="label">{t}</h3><p>{d}</p></div>)}
      </div>
      <div className="founder">
        {has(site.founderPhoto) && <div className="founder-pic">
          {site.founderPhoto ? <img src={site.founderPhoto} alt={`Portrait of ${site.founder}`} loading="lazy" /> : <div className="founder-empty"><Fill label="founder portrait" /></div>}
          <span className="tag">Founder / EPICDEV</span>
        </div>}
        <div className="founder-text">
          <p className="big">Hi, I’m {site.founder}. I started EPICDEV to give growing businesses the kind of digital work usually reserved for big budgets.</p>
          <p>I work across design, development and search, so the thinking behind a site and the code that runs it come from the same place. <Fill value={site.founderBio} label="one line about your background" /></p>
          <a className="textlink" href="#contact">Work with me <Arrow /></a>
        </div>
      </div>
    </section>
  );
}
