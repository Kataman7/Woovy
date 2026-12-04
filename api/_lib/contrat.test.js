// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ACTIVITES, POLLUTIONS, PRODUITS, SYMPTOMES } from '../../partage/session.js'

const RACINE = resolve(import.meta.dirname, '../..')

describe('Cohérence contrat API et base de données', () => {
  const docApi = readFileSync(resolve(RACINE, 'docs/api.md'), 'utf8')
  const docBase = readFileSync(resolve(RACINE, 'docs/base-de-donnees.md'), 'utf8')

  it('documente chaque route exposée dans api/ dans docs/api.md', () => {
    const routes = readdirSync(resolve(RACINE, 'api'))
      .filter((nom) => nom.endsWith('.js') && !nom.startsWith('_'))
      .map((nom) => nom.replace(/\.js$/, ''))

    expect(routes.length).toBeGreaterThanOrEqual(6)
    for (const route of routes) {
      expect(docApi, `Route /api/${route} absente de docs/api.md`).toContain(`/api/${route}`)
    }
  })

  it('documente tous les codes de partage/session.js dans docs/api.md', () => {
    for (const code of [...ACTIVITES, ...PRODUITS, ...POLLUTIONS, ...SYMPTOMES]) {
      expect(docApi, `Code ${code} absent de docs/api.md`).toContain(`\`${code}\``)
    }
  })

  it('documente les tables sessions et conseils_ia avec RLS activé dans docs/base-de-donnees.md', () => {
    expect(docBase).toContain('create table sessions')
    expect(docBase).toContain('create table conseils_ia')
    expect(docBase).toContain('alter table sessions enable row level security')
    expect(docBase).toContain('alter table conseils_ia enable row level security')
  })
})
