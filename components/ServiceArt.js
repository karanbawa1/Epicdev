const g = { fill: 'none', strokeWidth: 1.2 };
const art = [
  <g key="0" {...g}><rect x="20" y="20" width="160" height="110" stroke="#4A4A52" /><path d="M20 38h160" stroke="#4A4A52" /><rect className="a-slide" x="36" y="52" width="70" height="10" fill="#F4F4F5" /><path d="M36 74h110M36 86h90" stroke="#4A4A52" strokeWidth="5" /><rect x="126" y="90" width="44" height="22" stroke="#4D7CFF" /><rect x="120" y="96" width="44" height="22" stroke="#4D7CFF" strokeOpacity=".35" /></g>,
  <g key="1" {...g}><path d="M40 40L100 75L160 40M100 75v45M40 40v70M160 40v70" stroke="#4A4A52" /><path className="a-flow" d="M40 40L100 75L160 40M100 75v45" stroke="#4D7CFF" strokeDasharray="6 60" /><g fill="#0A0A0B" stroke="#C8CCD4"><circle cx="40" cy="40" r="7" /><circle cx="160" cy="40" r="7" /><circle cx="100" cy="120" r="7" /></g><circle cx="100" cy="75" r="10" fill="#4D7CFF" /><circle cx="40" cy="110" r="5" fill="#4A4A52" /><circle cx="160" cy="110" r="5" fill="#4A4A52" /></g>,
  <g key="2" {...g}><text x="26" y="100" fontFamily="Playfair, serif" fontStyle="italic" fontSize="72" fill="#F4F4F5">Aa</text><g stroke="#4A4A52"><rect x="130" y="30" width="44" height="22" /><rect x="130" y="62" width="44" height="22" /></g><rect x="130" y="94" width="44" height="22" fill="#4D7CFF" /><path className="a-nudge" d="M150 108l14 26 4-10 10-4z" fill="#F4F4F5" /></g>,
  <g key="3" {...g}><rect x="24" y="24" width="152" height="22" rx="11" stroke="#4A4A52" /><circle cx="40" cy="35" r="5" stroke="#8A8A93" /><rect className="a-rise" x="24" y="60" width="152" height="12" fill="#4D7CFF" /><path d="M24 86h120M24 104h96M24 122h70" stroke="#33333A" strokeWidth="8" /></g>,
  <g key="4" {...g}><circle cx="100" cy="75" r="10" fill="#4D7CFF" /><g stroke="#C8CCD4"><circle className="a-ring" cx="100" cy="75" r="28" strokeOpacity=".5" /><circle className="a-ring" cx="100" cy="75" r="48" strokeOpacity=".3" /><circle className="a-ring" cx="100" cy="75" r="68" strokeOpacity=".15" /></g></g>,
  <g key="5" {...g}><path className="a-pulse" d="M16 80h50l10-30 16 60 14-44 8 14h70" stroke="#4D7CFF" strokeWidth="1.6" pathLength="100" /><path d="M16 120h168" stroke="#33333A" /><circle cx="184" cy="80" r="4" fill="#F4F4F5" /></g>,
];
export default function ServiceArt({ i }) {
  return <svg className="art" viewBox="0 0 200 150" aria-hidden="true">{art[i % art.length]}</svg>;
}
