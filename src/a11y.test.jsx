import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import Legerete from './ecrans/Legerete.jsx'
import MaSession from './ecrans/MaSession.jsx'
import MonMateriel from './ecrans/MonMateriel.jsx'

const RACINE = resolve(import.meta.dirname, '..')

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((composante) => {
      const valeur = Number.parseInt(composante, 16) / 255
      return valeur <= 0.03928 ? valeur / 12.92 : ((valeur + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function extraireCouleursTheme(css) {
  const couleurs = {}
  for (const [, nom, hex] of css.matchAll(/--(couleur-[a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    couleurs[nom] = hex
  }
  return couleurs
}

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

  it('respecte les ratios de contraste WCAG AA pour les couleurs du thème', () => {
    const css = readFileSync(resolve(RACINE, 'src/theme.css'), 'utf8')
    const c = extraireCouleursTheme(css)

    const pairesTexte = [
      ['couleur-texte', 'couleur-fond'],
      ['couleur-texte', 'couleur-surface'],
      ['couleur-texte-discret', 'couleur-fond'],
      ['couleur-texte-discret', 'couleur-surface'],
      ['couleur-primaire', 'couleur-fond'],
      ['couleur-primaire', 'couleur-surface'],
      ['couleur-primaire-fonce', 'couleur-fond'],
      ['couleur-primaire-fonce', 'couleur-surface'],
      ['couleur-sur-primaire', 'couleur-primaire'],
      ['couleur-sur-primaire', 'couleur-texte-discret'],
      ['couleur-texte', 'couleur-accent'],
      ['couleur-erreur', 'couleur-surface'],
      ['couleur-succes', 'couleur-surface'],
    ]
    for (const [avant, arriere] of pairesTexte) {
      expect(contraste(c[avant], c[arriere]), `${avant} sur ${arriere}`).toBeGreaterThanOrEqual(4.5)
    }

    const pairesInterface = [
      ['couleur-focus', 'couleur-fond'],
      ['couleur-focus', 'couleur-surface'],
      ['couleur-accent', 'couleur-primaire'],
      ['couleur-donnee', 'couleur-surface'],
    ]
    for (const [avant, arriere] of pairesInterface) {
      expect(contraste(c[avant], c[arriere]), `${avant} sur ${arriere}`).toBeGreaterThanOrEqual(3)
    }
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
