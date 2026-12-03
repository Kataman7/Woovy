import { useId } from 'react'
import { ACTIVITES, POLLUTIONS, SYMPTOMES } from '../../../partage/session.js'
import CasesACocher from '../../composants/CasesACocher.jsx'
import Champ from '../../composants/Champ.jsx'
import { TEXTES } from '../../textes.js'

const T = TEXTES.session

/** Champs facultatifs, repliés par défaut pour garder une saisie de 30 secondes. */
export default function Milieu({ valeurs, erreurs, modifier }) {
  const idActivite = useId()

  return (
    <details className="repli">
      <summary>{T.milieu}</summary>
      <div className="formulaire">
        <div className="champ">
          <label htmlFor={idActivite}>{T.activite}</label>
          <select
            id={idActivite}
            value={valeurs.activite}
            onChange={(evenement) => modifier('activite', evenement.target.value)}
          >
            {ACTIVITES.map((code) => (
              <option key={code} value={code}>
                {TEXTES.activites[code]}
              </option>
            ))}
          </select>
        </div>
        <CasesACocher
          legende={T.pollutions}
          codes={POLLUTIONS}
          libelles={TEXTES.pollutions}
          cochees={valeurs.pollutions}
          onChange={(liste) => modifier('pollutions', liste)}
        />
        <CasesACocher
          legende={T.symptomes}
          codes={SYMPTOMES}
          libelles={TEXTES.symptomes}
          cochees={valeurs.symptomes}
          onChange={(liste) => modifier('symptomes', liste)}
        />
        <Champ
          libelle={T.observations}
          multiligne
          rows={3}
          maxLength={500}
          value={valeurs.observations}
          erreur={erreurs.observations}
          onChange={(evenement) => modifier('observations', evenement.target.value)}
        />
      </div>
    </details>
  )
}
