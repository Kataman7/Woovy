import { useMemo, useState } from 'react'
import { TRIS, avisDe, themesRecurrents, trierAvis } from '../../../partage/avis.js'
import { TEXTES, remplir } from '../../textes.js'

const A = TEXTES.materiel.avis_clients
const NOTE_MAX = 5
const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

/** « 2026-11-22 » → « 22 novembre 2026 ». */
const dater = (date) => FORMAT_DATE.format(new Date(`${date}T00:00:00Z`))

function UnAvis({ avis, raisons }) {
  return (
    <li>
      <p className="materiel-avis-entete">
        <span className="materiel-avis-etoiles" aria-hidden="true">
          {'★'.repeat(avis.note) + '☆'.repeat(NOTE_MAX - avis.note)}
        </span>
        <span className="visuellement-cache">{remplir(A.note, avis)}</span>
        {` · ${A.auteurs[avis.auteur_niveau]} · `}
        <time dateTime={avis.date}>{dater(avis.date)}</time>
      </p>
      <p className="materiel-texte">{avis.texte}</p>
      {raisons.length > 0 && (
        <p className="champ-aide">{remplir(A.pourquoi, { raisons: raisons.map((code) => A.raisons[code]).join(', ') })}</p>
      )}
    </li>
  )
}

/** Avis de démonstration, triés selon le niveau choisi plus haut sur la fiche. */
export default function Avis({ produit, niveau }) {
  const [tri, setTri] = useState('niveau')
  // Sans niveau choisi, le tri « Pour mon niveau » n'a pas de sens : on montre les plus récents.
  const actif = tri === 'niveau' && !niveau ? 'recents' : tri
  const liste = avisDe(produit.id)
  const tries = useMemo(() => trierAvis(liste, produit, { tri: actif, niveau }), [liste, produit, actif, niveau])
  const recurrents = useMemo(() => themesRecurrents(liste), [liste])

  return (
    <>
      <p className="message materiel-avis-demo">{A.demo}</p>
      {recurrents.length > 0 && (
        <>
          <h4>{A.recurrents}</h4>
          <ul className="etiquettes">
            {recurrents.map(({ theme, nombre }) => (
              <li key={theme}>{remplir(A.recurrent, { theme: A.themes[theme], nombre })}</li>
            ))}
          </ul>
        </>
      )}
      <fieldset className="cases">
        <legend>{A.tri}</legend>
        {TRIS.map((valeur) => (
          <label key={valeur}>
            <input
              type="radio"
              name="tri-avis"
              checked={valeur === actif}
              disabled={valeur === 'niveau' && !niveau}
              onChange={() => setTri(valeur)}
            />
            {A.tris[valeur]}
          </label>
        ))}
      </fieldset>
      {!niveau && <p className="champ-aide">{A.sans_niveau}</p>}
      <ol className="materiel-avis" aria-label={A.titre_liste}>
        {tries.map(({ avis, raisons }) => (
          <UnAvis key={avis.id} avis={avis} raisons={raisons} />
        ))}
      </ol>
    </>
  )
}
