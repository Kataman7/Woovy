import { useState } from 'react'
import ChoixSpot from '../composants/ChoixSpot.jsx'
import EtatChargement from '../composants/EtatChargement.jsx'
import { hashDe } from '../navigation.js'
import { TEXTES } from '../textes.js'
import { useChargement } from '../useChargement.js'
import { cartesConditions, formaterHeure, preparerSession, spotDeDepart } from './conditions/calculs.js'
import { chargerConditions } from './conditions/charger.js'

const T = TEXTES.conditions
const SOURCE_URL = 'https://open-meteo.com/'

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
  const [spot, setSpot] = useState(() => spotDeDepart(globalThis.localStorage))
  const { phase, donnees, message, recharger } = useChargement(chargerConditions, spot)

  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <ChoixSpot libelle={T.choix_spot} spot={spot} onChoix={setSpot} className="champ conditions-spot" />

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
