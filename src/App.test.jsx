import { act, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.jsx'

async function allerA(hash) {
  await act(async () => {
    globalThis.location.hash = hash
    globalThis.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

afterEach(() => {
  globalThis.location.hash = ''
})

describe('App', () => {
  it('ouvre « Ma session » par défaut', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Note ta session' })).toBeInTheDocument()
  })

  it('propose les quatre onglets et signale l’onglet courant', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })

    const barre = screen.getByRole('navigation', { name: 'Navigation principale' })
    const liens = within(barre).getAllByRole('link')

    expect(liens.map((lien) => lien.textContent)).toEqual([
      'Conditions',
      'Ma session',
      'Mon carnet',
      'Espace Surfrider',
    ])
    expect(within(barre).getByRole('link', { name: 'Ma session' })).toHaveAttribute('aria-current', 'page')
    expect(within(barre).getByRole('link', { name: 'Conditions' })).not.toHaveAttribute('aria-current')
  })

  it.each([
    ['#/conditions', 'Conditions'],
    ['#/carnet', 'Mon carnet'],
    ['#/surfrider', 'Espace Surfrider'],
    ['#/materiel', 'Mon matériel'],
    ['#/legerete', 'Légèreté et mémoire'],
  ])('affiche l’écran de %s', async (hash, titre) => {
    render(<App />)

    await allerA(hash)

    // Le premier chargement d'un écran peut dépasser la seconde par défaut quand la machine est occupée.
    expect(await screen.findByRole('heading', { level: 1, name: titre }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('relie l’en-tête à la page « Mon matériel »', async () => {
    render(<App />)
    const lien = screen.getByRole('link', { name: 'Mon matériel' })
    expect(lien).toHaveAttribute('href', '#/materiel')

    await allerA('#/materiel')

    expect(lien).toHaveAttribute('aria-current', 'page')
    await screen.findByRole('heading', { level: 1, name: 'Mon matériel' })
  })

  it('relie le pied de page à la page « Légèreté »', async () => {
    render(<App />)
    const pied = screen.getByRole('contentinfo', { name: 'Pied de page' })
    const lien = within(pied).getByRole('link', { name: 'Légèreté et mémoire (< 300 Mo)' })
    expect(lien).toHaveAttribute('href', '#/legerete')

    await allerA('#/legerete')

    expect(lien).toHaveAttribute('aria-current', 'page')
    await screen.findByRole('heading', { level: 1, name: 'Légèreté et mémoire' })
  })

  it('offre un lien d’évitement vers le contenu', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute('href', '#contenu')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenu')
  })
})
