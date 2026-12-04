import EtatChargement from '../../composants/EtatChargement.jsx'
import { TEXTES } from '../../textes.js'
import { NIVEAUX, mentionSource } from './conseil.js'

const C = TEXTES.materiel.conseil

/** Choix Débutant / Expert et conseil adapté, rédigé par l'IA ou par le moteur de règles. */
export default function ConseilNiveau({ niveau, onNiveau, conseil }) {
  return (
    <section aria-labelledby="titre-conseil" className="materiel-conseil">
      <h3 id="titre-conseil">{C.titre}</h3>
      <fieldset className="cases">
        <legend>{C.niveau}</legend>
        {NIVEAUX.map((valeur) => (
          <label key={valeur}>
            <input type="radio" name="niveau" checked={valeur === niveau} onChange={() => onNiveau(valeur)} />
            {C[valeur]}
          </label>
        ))}
      </fieldset>
      {niveau && <EtatChargement phase={conseil.phase} message={conseil.message} recharger={conseil.recharger} />}
      {/* Zone toujours présente : le conseil reçu est annoncé aux lecteurs d'écran. */}
      <div aria-live="polite">
        {!niveau && <p className="champ-aide">{C.invitation}</p>}
        {niveau && conseil.phase === 'pret' && (
          <>
            <p className="materiel-texte">{conseil.donnees.texte}</p>
            <p className="champ-aide">{mentionSource(conseil.donnees.source)}</p>
          </>
        )}
      </div>
    </section>
  )
}
