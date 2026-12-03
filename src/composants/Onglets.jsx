import { ONGLETS, hashDe } from '../navigation.js'
import { TEXTES } from '../textes.js'

/** Barre d'onglets du bas de l'écran. */
export default function Onglets({ ecranActif }) {
  return (
    <nav className="onglets" aria-label={TEXTES.nav.libelle}>
      <ul>
        {ONGLETS.map((ecran) => (
          <li key={ecran}>
            <a href={hashDe(ecran)} aria-current={ecran === ecranActif ? 'page' : undefined}>
              {TEXTES.nav[ecran]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
