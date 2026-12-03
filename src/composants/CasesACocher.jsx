import { basculer } from '../ecrans/ma-session/formulaire.js'

/** Groupe de cases à cocher : `libelles` associe chaque code à son texte. */
export default function CasesACocher({ legende, codes, libelles, cochees, onChange }) {
  return (
    <fieldset className="cases">
      <legend>{legende}</legend>
      {codes.map((code) => (
        <label key={code}>
          <input
            type="checkbox"
            checked={cochees.includes(code)}
            onChange={() => onChange(basculer(cochees, code))}
          />
          {libelles[code]}
        </label>
      ))}
    </fieldset>
  )
}
