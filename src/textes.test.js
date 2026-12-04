import { describe, expect, it } from 'vitest'
import doc from '../docs/textes.md?raw'
import { TEXTES, remplir } from './textes.js'

const entrees = (objet, prefixe) =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? entrees(valeur, `${prefixe}${cle}.`) : [[`${prefixe}${cle}`, valeur]],
  )

describe('textes', () => {
  it.each(entrees(TEXTES, ''))('docs/textes.md donne %s mot pour mot', (cle, valeur) => {
    expect(doc).toContain(`| \`${cle}\` | ${valeur.replaceAll('|', String.raw`\|`)} |`)
  })
})

describe('remplir', () => {
  it('remplace les clés connues et formate les nombres à la française', () => {
    expect(remplir('{kg} kg en {annees} an(s), taille {taille}', { kg: 0.483, annees: 3, taille: 'M' })).toBe(
      '0,5 kg en 3 an(s), taille M',
    )
  })

  it('montre un tiret pour une valeur absente et laisse les clés inconnues', () => {
    expect(remplir('Air à {air} °C, {autre}', { air: null })).toBe('Air à – °C, {autre}')
    expect(remplir('Sans clé')).toBe('Sans clé')
  })
})
