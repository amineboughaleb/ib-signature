'use client';

import { useEffect, useId, useState } from 'react';

/**
 * Les deux champs invisibles des formulaires d'audit et de contact
 * (7 décembre 2026) : un piège que seuls les robots remplissent, et le temps
 * passé sur le formulaire, compté par le navigateur. Voir `lib/antispam.ts`.
 */
export default function ChampsAntiRobot() {
  const id = useId();
  const [duree, setDuree] = useState('');
  useEffect(() => {
    const debut = Date.now();
    const minuterie = setInterval(() => setDuree(String(Date.now() - debut)), 500);
    return () => clearInterval(minuterie);
  }, []);
  return (
    <>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${id}-site`}>Site web</label>
        <input id={`${id}-site`} type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="duree" value={duree} />
    </>
  );
}
