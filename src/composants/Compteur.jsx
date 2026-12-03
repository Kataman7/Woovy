import { useId } from 'react'
import { bornerCompteur } from '../ecrans/ma-session/formulaire.js'
import { TEXTES } from '../textes.js'

/** Nombre entier réglable au pouce : boutons − et +, ou saisie directe. */
export default function Compteur({ libelle, valeur, max, onChange }) {
  const id = useId()
  const regler = (saisie) => onChange(bornerCompteur(saisie, max))

  return (
    <div className="compteur">
      <label htmlFor={id}>{libelle}</label>
      <button
        type="button"
        aria-label={`${TEXTES.session.diminuer} : ${libelle}`}
        disabled={valeur <= 0}
        onClick={() => regler(valeur - 1)}
      >
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={valeur}
        onChange={(evenement) => regler(evenement.target.value)}
      />
      <button
        type="button"
        aria-label={`${TEXTES.session.augmenter} : ${libelle}`}
        disabled={valeur >= max}
        onClick={() => regler(valeur + 1)}
      >
        +
      </button>
    </div>
  )
}
