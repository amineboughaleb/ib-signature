import { colonnesTrajets, lignesTrajets, sourceTrajets, type Langue } from '@/lib/trajets';

/**
 * Le tableau des temps de trajet (lot du 22 décembre 2026), suivi de sa phrase
 * de source. Rendu par le serveur ; sur un téléphone, seul le tableau défile.
 * `quartiers` limite les lignes (pages quartier).
 */
export default function TableTrajets({ langue, quartiers }: { langue: Langue; quartiers?: string[] }) {
  const lignes = lignesTrajets(langue, quartiers);
  if (!lignes.length) return null;
  return (
    <>
      <div className="tableau-defile">
        <table className="tableau-quartiers tableau-trajets">
          <thead>
            <tr>
              {colonnesTrajets(langue).map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l[0]}>
                <th scope="row">{l[0]}</th>
                {l.slice(1).map((c, k) => (
                  <td key={k}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>
        {sourceTrajets(langue)}
      </p>
    </>
  );
}
