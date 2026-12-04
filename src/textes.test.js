import { describe, expect, it } from 'vitest'
import doc from '../docs/textes.md?raw'
import { TEXTES } from './textes.js'

const entrees = (objet, prefixe) =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? entrees(valeur, `${prefixe}${cle}.`) : [[`${prefixe}${cle}`, valeur]],
  )

describe('textes', () => {
  it.each(entrees(TEXTES, ''))('docs/textes.md donne %s mot pour mot', (cle, valeur) => {
    expect(doc).toContain(`| \`${cle}\` | ${valeur.replaceAll('|', String.raw`\|`)} |`)
  })
})
