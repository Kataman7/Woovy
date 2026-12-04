import {
  LIMITE_MEMOIRE_MO,
  MESURES_MEMOIRE,
  SOCLE_JS_GZIP_KO,
  TECHNIQUES_LEGERETE,
  formaterKo,
  formaterMo,
  picMemoireMo,
  pourcentageBudget,
} from '../donnees/memoire.js'
import { TEXTES } from '../textes.js'

const T = TEXTES.legerete

export default function Legerete({ mesures = MESURES_MEMOIRE } = {}) {
  const pic = picMemoireMo(mesures)
  const partPic = pourcentageBudget(pic)

  return (
    <section aria-labelledby="titre-ecran" className="legerete">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <section aria-labelledby="titre-budget">
        <h2 id="titre-budget">{T.budget_titre}</h2>
        <dl className="chiffres">
          <div>
            <dt>{T.limite}</dt>
            <dd>{`${LIMITE_MEMOIRE_MO} Mo`}</dd>
          </div>
          <div>
            <dt>{T.pic_mesure}</dt>
            <dd>{pic === null ? T.non_mesure : formaterMo(pic)}</dd>
          </div>
          <div>
            <dt>{T.socle}</dt>
            <dd>{formaterKo(SOCLE_JS_GZIP_KO)}</dd>
          </div>
        </dl>
        {pic !== null && (
          <div
            className="jauge"
            role="progressbar"
            aria-label={T.budget_titre}
            aria-valuemin={0}
            aria-valuemax={LIMITE_MEMOIRE_MO}
            aria-valuenow={pic}
            aria-valuetext={`${formaterMo(pic)} sur ${LIMITE_MEMOIRE_MO} Mo (${partPic} %)`}
          >
            <span className="jauge-remplissage" style={{ width: `${Math.max(partPic, 2)}%` }} />
          </div>
        )}
      </section>

      <section aria-labelledby="titre-techniques">
        <h2 id="titre-techniques">{T.techniques_titre}</h2>
        <ul className="liste-techniques">
          {TECHNIQUES_LEGERETE.map((technique) => (
            <li key={technique.id}>
              <h3>{technique.titre}</h3>
              <p>{technique.detail}</p>
              <p className="technique-fichier">
                <code>{technique.fichier}</code>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-mesures">
        <h2 id="titre-mesures">{T.mesures_titre}</h2>
        <p className="intro">{T.mesures_aide}</p>
        <table className="tableau">
          <caption className="visuellement-cache">{T.mesures_titre}</caption>
          <thead>
            <tr>
              <th scope="col">{T.colonne_ecran}</th>
              <th scope="col">{T.colonne_memoire}</th>
              <th scope="col">{T.colonne_bundle}</th>
              <th scope="col">{T.colonne_budget}</th>
            </tr>
          </thead>
          <tbody>
            {mesures.map((mesure) => (
              <tr key={mesure.id}>
                <th scope="row">{mesure.ecran}</th>
                <td>{mesure.memoireMo === null ? T.non_mesure : formaterMo(mesure.memoireMo)}</td>
                <td>{formaterKo(mesure.chunkGzipKo)}</td>
                <td>{mesure.memoireMo === null ? '—' : `${pourcentageBudget(mesure.memoireMo)} %`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  )
}
