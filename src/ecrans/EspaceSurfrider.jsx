import { Suspense, lazy, useMemo } from 'react'
import { TEXTES } from '../textes.js'
import { formaterNombre, formaterTemps, libelleDate } from './surfrider/calculs.js'
import Signalements from './surfrider/Signalements.jsx'
import TableauSpots from './surfrider/TableauSpots.jsx'
import { useDonneesSurfrider } from './surfrider/useDonneesSurfrider.js'

// La carte (Leaflet) et le graphique ne sont téléchargés qu'au moment de les afficher.
const CarteSpots = lazy(() => import('./surfrider/CarteSpots.jsx'))
const GraphiqueExposition = lazy(() => import('./surfrider/GraphiqueExposition.jsx'))

const T = TEXTES.surfrider

function Chiffres({ statistiques }) {
  const { periode, total_sessions: sessions, surfeurs, duree_totale_minutes: minutes } = statistiques
  return (
    <section aria-labelledby="titre-chiffres">
      <h2 id="titre-chiffres">{T.chiffres}</h2>
      <p className="intro">{`${T.periode} : du ${libelleDate(periode.du)} au ${libelleDate(periode.au)}`}</p>
      <dl className="chiffres">
        <div>
          <dt>{T.sessions}</dt>
          <dd>{formaterNombre(sessions)}</dd>
        </div>
        <div>
          <dt>{T.surfeurs}</dt>
          <dd>{formaterNombre(surfeurs)}</dd>
        </div>
        <div>
          <dt>{T.exposition_totale}</dt>
          <dd>{formaterTemps(minutes)}</dd>
        </div>
      </dl>
    </section>
  )
}

function Tableau({ statistiques, signalements }) {
  const spotsPlaces = useMemo(
    () => statistiques.par_spot.filter(({ latitude, longitude }) => latitude !== null && longitude !== null),
    [statistiques],
  )
  const attente = <p role="status">{TEXTES.appli.chargement}</p>

  return (
    <>
      <Chiffres statistiques={statistiques} />
      {statistiques.total_sessions === 0 ? (
        <p>{T.aucune_session}</p>
      ) : (
        <>
          <section aria-labelledby="titre-carte">
            <h2 id="titre-carte">{T.carte}</h2>
            <p className="intro">{T.carte_aide}</p>
            <Suspense fallback={<p role="status">{T.carte_chargement}</p>}>
              <CarteSpots spots={spotsPlaces} />
            </Suspense>
            <TableauSpots spots={statistiques.par_spot} />
          </section>
          <section aria-labelledby="titre-exposition">
            <h2 id="titre-exposition">{T.exposition}</h2>
            <Suspense fallback={attente}>
              <GraphiqueExposition statistiques={statistiques} />
            </Suspense>
          </section>
        </>
      )}
      <section aria-labelledby="titre-signalements">
        <h2 id="titre-signalements">{T.signalements}</h2>
        <p className="intro">{T.signalements_aide}</p>
        <Signalements signalements={signalements} />
      </section>
    </>
  )
}

export default function EspaceSurfrider() {
  const { phase, statistiques, signalements, message, recharger } = useDonneesSurfrider()

  return (
    <section aria-labelledby="titre-ecran" className="surfrider">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>
      <p className="export">
        <a className="bouton" href="/api/export" download>
          {T.export}
        </a>
        <span className="intro">{T.export_aide}</span>
      </p>

      {phase === 'chargement' && <p role="status">{TEXTES.appli.chargement}</p>}
      {phase === 'erreur' && (
        <div className="message message-erreur" role="alert">
          <p>{message}</p>
          <button type="button" className="bouton" onClick={recharger}>
            {TEXTES.appli.reessayer}
          </button>
        </div>
      )}
      {phase === 'pret' && <Tableau statistiques={statistiques} signalements={signalements} />}
    </section>
  )
}
