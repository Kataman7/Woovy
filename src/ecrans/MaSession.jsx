import { ACTIVITES, PRODUITS, calculerDureeMinutes, formaterDuree } from '../../partage/session.js'
import CasesACocher from '../composants/CasesACocher.jsx'
import Champ from '../composants/Champ.jsx'
import { spotsDe, villesConnues } from '../donnees/spots.js'
import { TEXTES } from '../textes.js'
import Frequentation from './ma-session/Frequentation.jsx'
import Milieu from './ma-session/Milieu.jsx'
import RaconteSession from './ma-session/RaconteSession.jsx'
import { useFormulaireSession } from './ma-session/useFormulaireSession.js'

const T = TEXTES.session

export default function MaSession() {
  const { valeurs, erreurs, etat, message, modifier, preremplir, envoyer, recommencer } = useFormulaireSession()

  if (etat === 'succes') {
    return (
      <section aria-labelledby="titre-ecran">
        <h1 id="titre-ecran">{T.titre}</h1>
        <p role="status" className="message message-succes">
          {T.succes}
        </p>
        <button type="button" className="bouton" onClick={recommencer}>
          {T.nouvelle}
        </button>
      </section>
    )
  }

  const champ = (nom, proprietes) => ({
    name: nom,
    value: valeurs[nom],
    erreur: erreurs[nom],
    onChange: (evenement) => modifier(nom, evenement.target.value),
    ...proprietes,
  })
  const duree = calculerDureeMinutes(valeurs.heure_debut, valeurs.heure_fin)
  const envoiEnCours = etat === 'envoi'

  function soumettre(evenement) {
    evenement.preventDefault()
    // envoyer() gère lui-même ses erreurs : rien à attendre ici.
    void envoyer()
  }

  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>
      <RaconteSession preremplir={preremplir} />

      <form className="formulaire session-formulaire" noValidate onSubmit={soumettre}>
        <div className="formulaire session-essentiel">
          <Champ
            libelle={T.pseudo}
            aide={T.pseudo_aide}
            {...champ('pseudo', { type: 'text', autoComplete: 'nickname', autoCapitalize: 'none', maxLength: 30, required: true })}
          />
          <div className="rangee">
            <Champ
              libelle={T.ville}
              suggestions={villesConnues()}
              {...champ('ville', { type: 'text', maxLength: 80, required: true })}
            />
            <Champ
              libelle={T.spot}
              suggestions={spotsDe(valeurs.ville)}
              {...champ('spot', { type: 'text', maxLength: 80, required: true })}
            />
          </div>
          <Champ libelle={T.date} {...champ('date_session', { type: 'date', required: true })} />
          <div className="rangee">
            <Champ libelle={T.heure_debut} {...champ('heure_debut', { type: 'time', required: true })} />
            <Champ libelle={T.heure_fin} {...champ('heure_fin', { type: 'time', required: true })} />
          </div>
          <p className="duree">
            {T.duree} : <output>{duree ? formaterDuree(duree) : '--:--'}</output>
          </p>

          <CasesACocher
            legende={T.activite}
            codes={ACTIVITES}
            libelles={TEXTES.activites}
            unique
            nom="activite"
            cochees={[valeurs.activite]}
            onChange={(code) => modifier('activite', code)}
          />
        </div>

        {/* Champs facultatifs : sous l'essentiel sur téléphone, à côté sur grand écran. */}
        <section className="formulaire session-details" aria-labelledby="titre-details">
          <h2 id="titre-details">{TEXTES.details.titre}</h2>
          <Frequentation valeurs={valeurs} modifier={modifier} />
          <CasesACocher
            legende={T.produits}
            codes={PRODUITS}
            libelles={TEXTES.produits}
            cochees={valeurs.produits}
            onChange={(liste) => modifier('produits', liste)}
          />
          {valeurs.produits.includes('autre') && (
            <Champ libelle={T.produit_autre} {...champ('produit_autre', { type: 'text', maxLength: 80, required: true })} />
          )}
          <Milieu valeurs={valeurs} erreurs={erreurs} modifier={modifier} />
        </section>

        <div className="session-envoi">
          {message && (
            <p role="alert" className="message message-erreur">
              {message}
            </p>
          )}
          <button type="submit" className="bouton" disabled={envoiEnCours}>
            {envoiEnCours ? T.envoi : T.enregistrer}
          </button>
        </div>
      </form>
    </section>
  )
}
