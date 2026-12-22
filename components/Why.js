import { reasons } from '../content/site';
import { Bar } from './ui';

export default function Why() {
  return (
    <section id="why" className="sec">
      <Bar left="Why EPICDEV" right="What you can expect" />
      <div className="why">
        <h2><span data-burn>Built different,</span> <em>on <span data-coil>purpose.</span></em></h2>
        <ul>{reasons.map((r) => <li key={r.name} className="rise"><h3>{r.name}</h3><p>{r.desc}</p></li>)}</ul>
      </div>
    </section>
  );
}
