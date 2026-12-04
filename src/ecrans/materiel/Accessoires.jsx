import { useState } from 'react'
import { accessoiresDe } from '../../../partage/accessoires.js'
import ChoixSpot from '../../composants/ChoixSpot.jsx'
import { TEXTES, remplir } from '../../textes.js'
import { useChargement } from '../../useChargement.js'
import { spotDeDepart } from '../conditions/calculs.js'
import { chargerConditions } from '../conditions/charger.js'

const A = TEXTES.materiel.accessoires

/** Accessoires conseillés selon les conditions du spot retenu (celui de la dernière session). */
export default function Accessoires({ produit }) {
  const [spot, setSpot] = useState(() => spotDeDepart(globalThis.localStorage))
  const { phase, donnees } = useChargement(chargerConditions, spot)
  const actuel = phase === 'pret' ? (donnees.actuel ?? null) : null

  return (
    <>
      <p className="intro">{A.intro}</p>
      <ChoixSpot libelle={A.spot} spot={spot} onChoix={setSpot} />
      <div role="status">
        {phase === 'chargement' && <p>{TEXTES.appli.chargement}</p>}
        {phase !== 'chargement' && actuel === null && <p>{A.sans_conditions}</p>}
      </div>
      {phase !== 'chargement' && (
        <ul className="materiel-liste">
          {accessoiresDe(produit, actuel).map(({ id, valeurs }) => (
            <li key={id}>
              <strong>{A.regles[id].nom}</strong>
              {` : ${remplir(A.regles[id].pourquoi, valeurs)}`}
            </li>
          ))}
        </ul>
      )}
      <p className="champ-aide">{A.familles}</p>
    </>
  )
}
