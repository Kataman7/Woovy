import { Suspense, lazy, useEffect } from 'react'
import Onglets from './composants/Onglets.jsx'
import { hashDe, useEcran } from './navigation.js'
import { TEXTES } from './textes.js'

// Chaque écran est chargé à la demande : le téléphone ne télécharge et ne garde
// en mémoire que ce qui est affiché.
const ECRANS = {
  conditions: lazy(() => import('./ecrans/Conditions.jsx')),
  session: lazy(() => import('./ecrans/MaSession.jsx')),
  carnet: lazy(() => import('./ecrans/MonCarnet.jsx')),
  surfrider: lazy(() => import('./ecrans/EspaceSurfrider.jsx')),
  materiel: lazy(() => import('./ecrans/MonMateriel.jsx')),
  legerete: lazy(() => import('./ecrans/Legerete.jsx')),
}

export default function App() {
  const ecran = useEcran()
  const Ecran = ECRANS[ecran]

  useEffect(() => {
    document.title = `${TEXTES.nav[ecran]} — ${TEXTES.appli.nom}`
  }, [ecran])

  return (
    <>
      <a className="lien-evitement" href="#contenu">
        {TEXTES.appli.aller_au_contenu}
      </a>
      <header className="entete">
        <p className="entete-nom">{TEXTES.appli.nom}</p>
        <a href={hashDe('materiel')} aria-current={ecran === 'materiel' ? 'page' : undefined}>
          {TEXTES.nav.materiel}
        </a>
      </header>
      <main id="contenu" tabIndex={-1}>
        <Suspense fallback={<p role="status">{TEXTES.appli.chargement}</p>}>
          <Ecran />
        </Suspense>
      </main>
      <footer className="pied" aria-label={TEXTES.pied.libelle}>
        <a href={hashDe('legerete')} aria-current={ecran === 'legerete' ? 'page' : undefined}>
          {TEXTES.pied.legerete}
        </a>
      </footer>
      <Onglets ecranActif={ecran} />
    </>
  )
}
