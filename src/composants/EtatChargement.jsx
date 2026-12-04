import { TEXTES } from '../textes.js'

/** Message de chargement, ou d'erreur avec un bouton pour réessayer. */
export default function EtatChargement({ phase, message, recharger }) {
  if (phase === 'chargement') return <p role="status">{TEXTES.appli.chargement}</p>
  if (phase !== 'erreur') return null
  return (
    <div className="message message-erreur" role="alert">
      <p>{message}</p>
      <button type="button" className="bouton" onClick={recharger}>
        {TEXTES.appli.reessayer}
      </button>
    </div>
  )
}
