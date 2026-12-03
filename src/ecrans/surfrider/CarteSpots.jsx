import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { TEXTES } from '../../textes.js'
import { formaterSessions, formaterTemps, rayonCercle } from './calculs.js'

const CENTRE_FRANCE = [46.6, 2.4]
const TUILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

/** Bulle d'un spot, construite en texte : un nom saisi ne devient jamais du HTML. */
function bulle({ spot, ville, minutes, sessions }) {
  const element = document.createElement('span')
  element.textContent = `${spot} (${ville}) : ${formaterTemps(minutes)}, ${formaterSessions(sessions)}`
  return element
}

/** Carte Leaflet des spots ; un cercle par spot, d'autant plus grand que l'exposition est longue. */
export default function CarteSpots({ spots }) {
  const conteneur = useRef(null)

  useEffect(() => {
    const carte = L.map(conteneur.current, { scrollWheelZoom: false })
    L.tileLayer(TUILES, { maxZoom: 18, attribution: ATTRIBUTION }).addTo(carte)

    const maximum = Math.max(0, ...spots.map(({ minutes }) => minutes))
    const cercles = spots.map((spot) =>
      L.circleMarker([spot.latitude, spot.longitude], {
        radius: rayonCercle(spot.minutes, maximum),
        className: 'cercle-spot',
      })
        .bindTooltip(bulle(spot))
        .addTo(carte),
    )

    if (cercles.length > 0) {
      carte.fitBounds(L.featureGroup(cercles).getBounds(), { padding: [24, 24], maxZoom: 11 })
    } else {
      carte.setView(CENTRE_FRANCE, 5)
    }
    return () => carte.remove()
  }, [spots])

  return <div ref={conteneur} className="carte" role="region" aria-label={TEXTES.surfrider.carte_libelle} />
}
