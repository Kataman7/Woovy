import { useId, useMemo, useState } from 'react'
import { TEXTES } from '../../textes.js'
import {
  cleDuSpot,
  formaterSessions,
  formaterTemps,
  graduations,
  libelleMois,
  libelleMoisCourt,
  serieMensuelle,
} from './calculs.js'
import { useLargeur } from './useLargeur.js'

const T = TEXTES.surfrider
const HAUTEUR = 220
const MARGE = { haut: 22, droite: 8, bas: 26, gauche: 56 }
const BARRE_MAX = 24
const ARRONDI = 4
const LARGEUR_ETIQUETTE = 34
const LARGEUR_MIN = 240

/** Colonne à bout arrondi, carrée sur la ligne de base. */
function cheminBarre(x, y, largeur, hauteur) {
  const r = Math.min(ARRONDI, hauteur, largeur / 2)
  const base = y + hauteur
  return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + largeur - r}Q${x + largeur},${y} ${x + largeur},${y + r}V${base}Z`
}

/** Temps d'exposition cumulé par mois, pour tous les spots ou pour un seul. */
export default function GraphiqueExposition({ statistiques }) {
  const id = useId()
  const [cleSpot, setCleSpot] = useState('')
  const [survol, setSurvol] = useState(null)
  const [conteneur, largeurMesuree] = useLargeur(320)
  const largeur = Math.max(largeurMesuree, LARGEUR_MIN)
  const serie = useMemo(() => serieMensuelle(statistiques, cleSpot || null), [statistiques, cleSpot])

  const graduationsY = graduations(Math.max(...serie.map(({ minutes }) => minutes)))
  const echelle = graduationsY.at(-1)
  const hauteurUtile = HAUTEUR - MARGE.haut - MARGE.bas
  const pas = (largeur - MARGE.gauche - MARGE.droite) / serie.length
  const largeurBarre = Math.min(BARRE_MAX, pas * 0.6)
  const y = (minutes) => MARGE.haut + hauteurUtile * (1 - minutes / echelle)
  const xCentre = (index) => MARGE.gauche + pas * (index + 0.5)
  const unSurDeux = pas < LARGEUR_ETIQUETTE
  const indexMax = serie.reduce((meilleur, point, i) => (point.minutes > serie[meilleur].minutes ? i : meilleur), 0)
  const pointSurvole = survol === null ? null : serie[survol]

  return (
    <div className="graphique">
      <div className="champ">
        <label htmlFor={`${id}-spot`}>{T.choix_spot}</label>
        <select id={`${id}-spot`} value={cleSpot} onChange={(evenement) => setCleSpot(evenement.target.value)}>
          <option value="">{T.tous_spots}</option>
          {statistiques.par_spot.map((spot) => (
            <option key={cleDuSpot(spot)} value={cleDuSpot(spot)}>
              {`${spot.spot} (${spot.ville})`}
            </option>
          ))}
        </select>
      </div>

      <div className="graphique-zone" ref={conteneur} onPointerLeave={() => setSurvol(null)}>
        <svg width={largeur} height={HAUTEUR} role="img" aria-label={`${T.exposition}. ${T.tableau}.`}>
          {graduationsY.map((valeur) => (
            <g key={valeur}>
              <line className="graphique-grille" x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={y(valeur)} y2={y(valeur)} />
              <text className="graphique-axe" x={MARGE.gauche - 6} y={y(valeur)} dy="0.32em" textAnchor="end">
                {formaterTemps(valeur)}
              </text>
            </g>
          ))}
          {serie.map((point, index) => {
            const haut = y(point.minutes)
            const x = xCentre(index)
            return (
              <g key={point.mois}>
                {point.minutes > 0 && (
                  <path
                    className={survol === index ? 'graphique-barre est-survolee' : 'graphique-barre'}
                    d={cheminBarre(x - largeurBarre / 2, haut, largeurBarre, HAUTEUR - MARGE.bas - haut)}
                  />
                )}
                {index === indexMax && point.minutes > 0 && (
                  <text className="graphique-valeur" x={x} y={haut - 6} textAnchor="middle">
                    {formaterTemps(point.minutes)}
                  </text>
                )}
                {(!unSurDeux || index % 2 === (serie.length - 1) % 2) && (
                  <text className="graphique-axe" x={x} y={HAUTEUR - 8} textAnchor="middle">
                    {libelleMoisCourt(point.mois)}
                  </text>
                )}
                <rect
                  className="graphique-cible"
                  x={x - pas / 2}
                  y={MARGE.haut}
                  width={pas}
                  height={hauteurUtile}
                  onPointerEnter={() => setSurvol(index)}
                  onPointerDown={() => setSurvol(index)}
                />
              </g>
            )
          })}
        </svg>
        {pointSurvole && (
          <p
            className="graphique-bulle"
            style={{ left: `${Math.min(Math.max(xCentre(survol), 80), largeur - 80)}px` }}
          >
            <strong>{libelleMois(pointSurvole.mois)}</strong>
            <br />
            {`${formaterTemps(pointSurvole.minutes)} · ${formaterSessions(pointSurvole.sessions)}`}
          </p>
        )}
      </div>

      <details>
        <summary>{T.tableau}</summary>
        <table className="tableau">
          <caption className="visuellement-cache">{T.exposition}</caption>
          <thead>
            <tr>
              <th scope="col">{T.mois}</th>
              <th scope="col">{T.temps}</th>
              <th scope="col">{T.sessions}</th>
            </tr>
          </thead>
          <tbody>
            {serie.map((point) => (
              <tr key={point.mois}>
                <th scope="row">{libelleMois(point.mois)}</th>
                <td>{formaterTemps(point.minutes)}</td>
                <td>{point.sessions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
