import { useEffect, useState } from 'react'

const synthese = () => globalThis.speechSynthesis

/**
 * Lecture à voix haute par la synthèse vocale du navigateur, en français.
 * `disponible` est faux quand le navigateur ne la propose pas.
 * La lecture s'arrête quand le composant disparaît.
 */
export function useLectureVocale() {
  const disponible = Boolean(synthese() && globalThis.SpeechSynthesisUtterance)
  const [enCours, setEnCours] = useState(false)

  useEffect(() => () => synthese()?.cancel(), [])

  const lire = (texte) => {
    synthese().cancel()
    const enonce = new globalThis.SpeechSynthesisUtterance(texte)
    enonce.lang = 'fr-FR'
    enonce.onend = () => setEnCours(false)
    enonce.onerror = () => setEnCours(false)
    setEnCours(true)
    synthese().speak(enonce)
  }

  const arreter = () => {
    synthese().cancel()
    setEnCours(false)
  }

  return { disponible, enCours, lire, arreter }
}
