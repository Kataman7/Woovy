import { TEXTES } from '../../textes.js'
import { cleDuSpot, formaterTemps } from './calculs.js'

const T = TEXTES.surfrider

/** Les chiffres de la carte en tableau, et les spots qu'elle ne peut pas placer. */
export default function TableauSpots({ spots }) {
  const sansPosition = spots.filter(({ latitude, longitude }) => latitude === null || longitude === null)

  return (
    <>
      {sansPosition.length > 0 && (
        <p className="intro">
          {`${T.sans_position} ${sansPosition.map(({ spot, ville }) => `${spot} (${ville})`).join(', ')}`}
        </p>
      )}
      <details>
        <summary>{T.tableau}</summary>
        <table className="tableau">
          <caption className="visuellement-cache">{T.carte}</caption>
          <thead>
            <tr>
              <th scope="col">{T.choix_spot}</th>
              <th scope="col">{T.temps}</th>
              <th scope="col">{T.sessions}</th>
            </tr>
          </thead>
          <tbody>
            {spots.map((spot) => (
              <tr key={cleDuSpot(spot)}>
                <th scope="row">{`${spot.spot} (${spot.ville})`}</th>
                <td>{formaterTemps(spot.minutes)}</td>
                <td>{spot.sessions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
