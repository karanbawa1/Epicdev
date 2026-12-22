'use client';
import { useEffect, useRef } from 'react';
import { site } from '../content/site';

// One fixed canvas. The 3D character moves between elements marked data-avatar="<turn in degrees>".
// It coils around words marked data-coil where no such element is near, and its fire turns data-burn elements blue.
// The second canvas sits above the text, for the fire and the part of a coil that passes in front.
// Optional: data-tilt (degrees, seen from above) and data-cut (fade out below this height, 0 to 1).
export default function AvatarStage() {
  const ref = useRef(null), front = useRef(null);
  useEffect(() => {
    let stop, cancelled = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('./avatarScene')
      .then(({ createAvatar }) => {
        if (!cancelled) stop = createAvatar(ref.current, front.current, { model: site.avatarModel, reduced });
      })
      .catch(() => document.documentElement.classList.add('no-webgl'));
    return () => { cancelled = true; stop?.(); };
  }, []);
  return <><canvas ref={ref} className="stage" aria-hidden="true" /><canvas ref={front} className="stage stage-front" aria-hidden="true" /></>;
}
