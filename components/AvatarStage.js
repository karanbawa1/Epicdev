'use client';
import { useEffect, useRef } from 'react';
import { site } from '../content/site';

// One fixed canvas. The 3D character moves between elements marked data-avatar="<turn in degrees>".
// Optional: data-tilt (degrees, seen from above) and data-cut (fade out below this height, 0 to 1).
export default function AvatarStage() {
  const ref = useRef(null);
  useEffect(() => {
    let stop, cancelled = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('./avatarScene')
      .then(({ createAvatar }) => {
        if (!cancelled) stop = createAvatar(ref.current, { model: site.avatarModel, reduced });
      })
      .catch(() => document.documentElement.classList.add('no-webgl'));
    return () => { cancelled = true; stop?.(); };
  }, []);
  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
