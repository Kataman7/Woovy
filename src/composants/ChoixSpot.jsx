import { useId } from 'react'
import { SPOTS } from '../donnees/spots.js'

/** Liste déroulante des spots connus. */
export default function ChoixSpot({ libelle, spot, onChoix, className = 'champ' }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id}>{libelle}</label>
      <select id={id} value={SPOTS.indexOf(spot)} onChange={(evenement) => onChoix(SPOTS[evenement.target.value])}>
        {SPOTS.map((connu, rang) => (
          <option key={`${connu.ville}-${connu.spot}`} value={rang}>
            {`${connu.ville} — ${connu.spot}`}
          </option>
        ))}
      </select>
    </div>
  )
}
