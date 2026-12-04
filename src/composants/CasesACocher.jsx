import { basculer } from '../ecrans/ma-session/formulaire.js'

/**
 * Groupe de cases à cocher : `libelles` associe chaque code à son texte.
 * Avec `unique`, un seul choix (boutons radio nommés `nom`) : `cochees` contient
 * le code choisi et `onChange` reçoit le nouveau code.
 */
export default function CasesACocher({ legende, codes, libelles, cochees, onChange, unique = false, nom }) {
  const choisir = (code) => onChange(unique ? code : basculer(cochees, code))

  return (
    <fieldset className="cases">
      <legend>{legende}</legend>
      {codes.map((code) => (
        <label key={code}>
          <input
            type={unique ? 'radio' : 'checkbox'}
            name={nom}
            checked={cochees.includes(code)}
            onChange={() => choisir(code)}
          />
          {libelles[code]}
        </label>
      ))}
    </fieldset>
  )
}
