import { useId, useState } from 'react'
import { appelerApi } from '../client-api.js'
import EtatChargement from '../composants/EtatChargement.jsx'
import { SPOTS } from '../donnees/spots.js'
import { hashDe } from '../navigation.js'
import { TEXTES } from '../textes.js'
import { useChargement } from '../useChargement.js'
import { cartesConditions, formaterHeure, preparerSession, spotDeDepart } from './conditions/calculs.js'

const T = TEXTES.conditions
const SOURCE_URL = 'https://open-meteo.com/'

const chargerConditions = ({ latitude, longitude }) =>
  appelerApi('/api/conditions', { parametres: { latitude, longitude } })

function Cartes({ conditions }) {
  return (
    <>
      <p className="intro">{`${T.prevision} ${formaterHeure(conditions.actuel.heure)}`}</p>
      <dl className="chiffres conditions-cartes">
        {cartesConditions(conditions).map(({ titre, valeur, details }) => (
          <div key={titre}>
            <dt>{titre}</dt>
            <dd>{valeur}</dd>
            {details.map((detail) => (
              <dd key={detail} className="conditions-detail">
                {detail}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </>
  )
}

export default function Conditions() {
  const idSpot = useId()
  const [spot, setSpot] = useState(() => spotDeDepart(globalThis.localStorage))
  const { phase, donnees, message, recharger } = useChargement(chargerConditions, spot)

  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <div className="champ conditions-spot">
        <label htmlFor={idSpot}>{T.choix_spot}</label>
        <select id={idSpot} value={SPOTS.indexOf(spot)} onChange={(evenement) => setSpot(SPOTS[evenement.target.value])}>
          {SPOTS.map((connu, rang) => (
            <option key={`${connu.ville}-${connu.spot}`} value={rang}>
              {`${connu.ville} — ${connu.spot}`}
            </option>
          ))}
        </select>
      </div>

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && (donnees.actuel ? <Cartes conditions={donnees} /> : <p>{T.non_disponible}</p>)}

      <p className="conditions-action">
        <a className="bouton" href={hashDe('session')} onClick={() => preparerSession(globalThis.localStorage, spot)}>
          {T.j_y_vais}
        </a>
        <span className="intro">{T.j_y_vais_aide}</span>
      </p>
      <p className="conditions-source">
        <a href={SOURCE_URL}>{T.source}</a>
      </p>
    </section>
  )
}
