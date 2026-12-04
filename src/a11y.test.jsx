import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import Legerete from './ecrans/Legerete.jsx'
import MaSession from './ecrans/MaSession.jsx'
import MonMateriel from './ecrans/MonMateriel.jsx'

const RACINE = resolve(import.meta.dirname, '..')

function verifierHierarchieTitres(conteneur) {
  const titres = [...conteneur.querySelectorAll('h1, h2, h3, h4, h5, h6')]
  const niveaux = titres.map((titre) => Number(titre.tagName.slice(1)))
  expect(niveaux.filter((n) => n === 1)).toHaveLength(1)
  expect(niveaux[0]).toBe(1)
  for (let i = 1; i < niveaux.length; i += 1) {
    expect(niveaux[i] - niveaux[i - 1]).toBeLessThanOrEqual(1)
  }
}

function verifierTableaux(conteneur) {
  for (const tableau of conteneur.querySelectorAll('table')) {
    expect(tableau.querySelector('caption')?.textContent?.trim()).toBeTruthy()
    expect(tableau.querySelectorAll('th[scope="col"]').length).toBeGreaterThan(0)
    expect(tableau.querySelectorAll('th[scope="row"]').length).toBeGreaterThan(0)
  }
}

afterEach(() => {
  globalThis.location.hash = ''
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('Accessibilité (a11y)', () => {
  it('déclare lang="fr" et un titre dans index.html', () => {
    const html = readFileSync(resolve(RACINE, 'index.html'), 'utf8')
    expect(html).toMatch(/<html\s+lang="fr">/)
    expect(html).toMatch(/<title>[^<]+<\/title>/)
  })

  it('garde des accolades équilibrées et un focus contrasté dans src/theme.css', () => {
    const css = readFileSync(resolve(RACINE, 'src/theme.css'), 'utf8')
    const ouvrantes = (css.match(/\{/g) ?? []).length
    const fermantes = (css.match(/\}/g) ?? []).length
    expect(ouvrantes).toBe(fermantes)
    expect(css).toContain(':focus-visible')
    expect(css).toContain('.entete :focus-visible')
  })

  it('met à jour le titre du document selon l’écran actif', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    expect(document.title).toBe('Ma session — Woovy')

    await act(async () => {
      globalThis.location.hash = '#/legerete'
      globalThis.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    await screen.findByRole('heading', { level: 1, name: 'Légèreté et mémoire' })
    expect(document.title).toBe('Légèreté — Woovy')
  })

  it('respecte la hiérarchie de titres sur Ma session', () => {
    const { container } = render(<MaSession />)
    verifierHierarchieTitres(container)
  })

  it('respecte la hiérarchie de titres, les alt et les tableaux sur Mon matériel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({ erreur: 'Indisponible' }) }))
    const { container } = render(<MonMateriel />)
    await screen.findByText(/Conditions indisponibles/)
    verifierHierarchieTitres(container)
    for (const image of container.querySelectorAll('img')) {
      expect(image.getAttribute('alt')?.trim()).toBeTruthy()
    }

    const radioTechnique = screen.getAllByRole('radio')[1]
    fireEvent.click(radioTechnique)
    await screen.findByText(/Conditions indisponibles/)
    verifierHierarchieTitres(container)
    verifierTableaux(container)
  })

  it('expose les attributs ARIA de la barre de confort de lecture sur Mon matériel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({ erreur: 'Indisponible' }) }))
    render(<MonMateriel />)
    await screen.findByText(/Conditions indisponibles/)

    const barre = screen.getByRole('group', { name: 'Confort de lecture' })
    const boutonEpure = within(barre).getByRole('button', { name: 'Lecture épurée' })
    expect(boutonEpure).toHaveAttribute('aria-pressed', 'false')
    expect(within(barre).getByRole('button', { name: 'Réduire le texte' })).toBeDisabled()
    expect(within(barre).getByRole('button', { name: 'Agrandir le texte' })).toBeEnabled()

    fireEvent.click(boutonEpure)
    expect(boutonEpure).toHaveAttribute('aria-pressed', 'true')
  })

  it('respecte la hiérarchie de titres et les tableaux sur Légèreté', () => {
    const { container } = render(<Legerete />)
    verifierHierarchieTitres(container)
    verifierTableaux(container)
  })
})
