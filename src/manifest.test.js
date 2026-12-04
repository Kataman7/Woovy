import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const RACINE = resolve(import.meta.dirname, '..')

describe('Installabilité téléphone (PWA) et partage', () => {
  it('déclare un manifest web valide pointant vers des icônes existantes', () => {
    const manifest = JSON.parse(readFileSync(resolve(RACINE, 'public/manifest.webmanifest'), 'utf8'))

    expect(manifest.short_name).toBe('Woovy')
    expect(manifest.lang).toBe('fr')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.icons.length).toBeGreaterThan(0)
    for (const icone of manifest.icons) {
      expect(existsSync(resolve(RACINE, 'public', icone.src.replace(/^\//, '')))).toBe(true)
    }
  })

  it('relie le manifest et les métadonnées Open Graph dans index.html', () => {
    const html = readFileSync(resolve(RACINE, 'index.html'), 'utf8')

    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('property="og:description"')
    expect(html).toContain('property="og:locale" content="fr_FR"')
  })
})
