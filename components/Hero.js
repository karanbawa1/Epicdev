import { Arrow } from './ui';

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="bar hero-bar"><span>Independent digital studio</span><span>Design, technology, growth</span></div>
      <h1>
        <span className="line"><span>Digital craft</span></span>{' '}
        <span className="line right"><span>built to <em data-burn>grow.</em></span></span>
      </h1>
      <div className="hero-avatar" data-avatar="-6" data-tilt="7">
        <svg className="fallback" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="150" /><ellipse cx="200" cy="200" rx="150" ry="52" /><ellipse cx="200" cy="200" rx="150" ry="104" /><ellipse cx="200" cy="200" rx="52" ry="150" /><ellipse cx="200" cy="200" rx="104" ry="150" /></svg>
        <ul className="tokens" aria-label="Services">
          <li><a href="#services">Web development</a></li>
          <li><a data-burn href="#services">UI/UX design</a></li>
          <li><a href="#services">SEO</a></li>
          <li><a href="#services">Web apps</a></li>
        </ul>
      </div>
      <div className="hero-foot">
        <p>EPICDEV is an independent studio that designs and builds websites, web apps and search-ready digital products for businesses that want to <strong>look sharp and grow online.</strong></p>
        <a className="scroll-cue" href="#about">Scroll to rotate<i aria-hidden="true" /></a>
        <div className="actions">
          <a className="btn" data-burn href="#work">Explore our work <Arrow /></a>
          <a className="btn ghost" data-burn href="#contact">Let’s talk</a>
        </div>
      </div>
    </section>
  );
}
