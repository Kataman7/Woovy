import { describe, expect, it } from 'vitest'
import {
  LIMITE_MEMOIRE_MO,
  MESURES_MEMOIRE,
  SOCLE_JS_GZIP_KO,
  TECHNIQUES_LEGERETE,
  formaterKo,
  formaterMo,
  picMemoireMo,
  pourcentageBudget,
} from './memoire.js'

describe('donnees memoire', () => {
  it('définit la limite Red Bull de 300 Mo et les chunks mesurés de chaque écran', () => {
    expect(LIMITE_MEMOIRE_MO).toBe(300)
    expect(SOCLE_JS_GZIP_KO).toBeGreaterThan(0)
    expect(MESURES_MEMOIRE).toHaveLength(6)
    for (const mesure of MESURES_MEMOIRE) {
      expect(mesure.chunkGzipKo).toBeGreaterThan(0)
      expect(mesure.memoireMo === null || mesure.memoireMo < LIMITE_MEMOIRE_MO).toBe(true)
    }
  })

  it('liste les techniques réellement appliquées avec leur fichier source', () => {
    expect(TECHNIQUES_LEGERETE.length).toBeGreaterThanOrEqual(5)
    for (const technique of TECHNIQUES_LEGERETE) {
      expect(technique.titre).not.toBe('')
      expect(technique.detail).not.toBe('')
      expect(technique.fichier).not.toBe('')
    }
  })

  it('calcule le pic mémoire ou renvoie null si aucune mesure Chrome n’est renseignée', () => {
    expect(picMemoireMo([])).toBeNull()
    expect(picMemoireMo([{ memoireMo: null }])).toBeNull()
    expect(picMemoireMo([{ memoireMo: 42 }, { memoireMo: null }, { memoireMo: 85.4 }])).toBe(85.4)
  })

  it('calcule la part du budget mémoire bornée entre 0 et 100 %', () => {
    expect(pourcentageBudget(null)).toBe(0)
    expect(pourcentageBudget(0)).toBe(0)
    expect(pourcentageBudget(-5)).toBe(0)
    expect(pourcentageBudget(10, 0)).toBe(0)
    expect(pourcentageBudget(45, 300)).toBe(15)
    expect(pourcentageBudget(450, 300)).toBe(100)
  })

  it('formate les tailles en français', () => {
    expect(formaterMo(42.34)).toBe('42,3 Mo')
    expect(formaterKo(72.34)).toBe('72,3 Ko')
  })
})
