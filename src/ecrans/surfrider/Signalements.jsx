import { TEXTES } from '../../textes.js'
import { libelleDate } from './calculs.js'

const T = TEXTES.surfrider

/** Derniers signalements de pollution, du plus récent au plus ancien. */
export default function Signalements({ signalements }) {
  if (signalements.length === 0) return <p>{T.aucun_signalement}</p>

  return (
    <ul className="signalements">
      {signalements.map((signalement) => (
        <li key={signalement.id}>
          <p className="signalement-entete">
            <strong>{`${signalement.spot} (${signalement.ville})`}</strong>
            <time dateTime={signalement.date_session}>{libelleDate(signalement.date_session)}</time>
          </p>
          <ul className="etiquettes">
            {signalement.pollutions.map((code) => (
              <li key={code}>{TEXTES.pollutions[code] ?? code}</li>
            ))}
          </ul>
          {signalement.observations && <p className="signalement-remarque">{signalement.observations}</p>}
        </li>
      ))}
    </ul>
  )
}
