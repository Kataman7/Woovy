import { COMPTEURS } from '../../../partage/session.js'
import Compteur from '../../composants/Compteur.jsx'
import { TEXTES } from '../../textes.js'

const T = TEXTES.session
const PERSONNES = ['baigneurs', 'pratiquants_nautiques']
const BATEAUX = ['bateaux_peche', 'bateaux_loisir', 'bateaux_voile']

/** Fréquentation du spot : les cinq compteurs de la fiche Surfrider. */
export default function Frequentation({ valeurs, modifier }) {
  const compteur = (champ) => (
    <Compteur
      key={champ}
      libelle={T[champ]}
      valeur={valeurs[champ]}
      max={COMPTEURS[champ]}
      onChange={(nombre) => modifier(champ, nombre)}
    />
  )

  return (
    <fieldset className="groupe">
      <legend>{T.frequentation}</legend>
      {PERSONNES.map(compteur)}
      <fieldset className="groupe groupe-interne">
        <legend>{T.bateaux}</legend>
        {BATEAUX.map(compteur)}
      </fieldset>
    </fieldset>
  )
}
