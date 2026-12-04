import { Suspense, lazy, useMemo, useState } from 'react'
import illustrationVide from '../../package_design/Brandak/ecran_vide_woovy.svg'
import { dateDuJourParis } from '../../partage/session.js'
import { appelerApi } from '../client-api.js'
import Champ from '../composants/Champ.jsx'
import EtatChargement from '../composants/EtatChargement.jsx'
import { hashDe } from '../navigation.js'
import { TEXTES } from '../textes.js'
import { useChargement } from '../useChargement.js'
import { bilanCarnet } from './carnet/calculs.js'
import ListeSessions from './carnet/ListeSessions.jsx'
import { ecrireMemoire, lireMemoire } from './ma-session/formulaire.js'
import { formaterNombre, formaterTemps } from './surfrider/calculs.js'

// Le graphique n'est téléchargé que si le carnet contient des sessions.
const GraphiqueExposition = lazy(() => import('./surfrider/GraphiqueExposition.jsx'))

const T = TEXTES.carnet
const LIMITE = 200

/** Sessions du pseudo ; aucun appel tant que le pseudo est vide. */
async function chargerCarnet(pseudo) {
  if (pseudo === '') return []
  const { sessions } = await appelerApi('/api/sessions', { parametres: { pseudo, limite: LIMITE } })
  return sessions
}

function Bilan({ sessions }) {
  const bilan = useMemo(() => bilanCarnet(sessions, dateDuJourParis()), [sessions])

  return (
    <>
      <section aria-labelledby="titre-bilan">
        <h2 id="titre-bilan">{T.bilan}</h2>
        <p className="intro">{T.periode}</p>
        <dl className="chiffres">
          <div>
            <dt>{T.sessions}</dt>
            <dd>{formaterNombre(bilan.total_sessions)}</dd>
          </div>
          <div>
            <dt>{T.temps}</dt>
            <dd>{formaterTemps(bilan.duree_totale_minutes)}</dd>
          </div>
          <div>
            <dt>{T.spots}</dt>
            <dd>{formaterNombre(bilan.par_spot.length)}</dd>
          </div>
        </dl>
      </section>
      {bilan.total_sessions > 0 && (
        <section aria-labelledby="titre-exposition">
          <h2 id="titre-exposition">{T.exposition}</h2>
          <Suspense fallback={<p role="status">{TEXTES.appli.chargement}</p>}>
            <GraphiqueExposition statistiques={bilan} />
          </Suspense>
        </section>
      )}
    </>
  )
}

function Vide({ texte }) {
  return (
    <div className="carnet-vide">
      <p>{texte}</p>
      <a className="bouton" href={hashDe('session')}>
        {T.premiere}
      </a>
    </div>
  )
}

/** Écran vide illustré (design Brandak) : le carnet existe mais n'a encore aucune session. */
function AucuneSession() {
  const V = TEXTES.vide
  return (
    <div className="carnet-vide ecran-vide">
      <img src={illustrationVide} alt="" width="160" height="160" loading="lazy" decoding="async" />
      <h2>{V.titre}</h2>
      <p>{V.texte}</p>
      <a className="bouton" href={hashDe('session')}>
        {V.bouton}
      </a>
    </div>
  )
}

export default function MonCarnet() {
  const [memoire] = useState(() => lireMemoire(globalThis.localStorage))
  const [saisie, setSaisie] = useState(memoire.pseudo)
  const [pseudo, setPseudo] = useState(memoire.pseudo)
  const { phase, donnees: sessions, message, recharger } = useChargement(chargerCarnet, pseudo)

  function chercher(evenement) {
    evenement.preventDefault()
    const nouveau = saisie.trim().toLowerCase()
    ecrireMemoire(globalThis.localStorage, { ...memoire, pseudo: nouveau })
    setPseudo(nouveau)
  }

  return (
    <section aria-labelledby="titre-ecran" className="carnet">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <form className="carnet-pseudo" onSubmit={chercher}>
        <Champ
          libelle={TEXTES.session.pseudo}
          type="text"
          autoComplete="nickname"
          autoCapitalize="none"
          maxLength={30}
          value={saisie}
          onChange={(evenement) => setSaisie(evenement.target.value)}
        />
        <button type="submit" className="bouton">
          {T.voir}
        </button>
      </form>

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && pseudo === '' && <Vide texte={T.sans_pseudo} />}
      {phase === 'pret' && pseudo !== '' && sessions.length === 0 && <AucuneSession />}
      {phase === 'pret' && sessions.length > 0 && (
        <>
          <Bilan sessions={sessions} />
          <section aria-labelledby="titre-liste">
            <h2 id="titre-liste">{T.liste}</h2>
            <ListeSessions sessions={sessions} />
          </section>
        </>
      )}
    </section>
  )
}
