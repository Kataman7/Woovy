import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MonMateriel from './MonMateriel.jsx'

const titresDesSections = () => screen.getAllByRole('heading', { level: 3 }).map((titre) => titre.textContent)
const choisir = (nom) => fireEvent.click(screen.getByRole('radio', { name: nom }))
const voirLeVelo = () => choisir('vélo gravel VAN RYSEL')
const groupe = (nom) => within(screen.getByRole('group', { name: nom }))

describe('Mon matériel : produit vendu par lot', () => {
  it('présente le premier produit avec le gabarit « lot »', () => {
    render(<MonMateriel />)

    expect(screen.getByRole('heading', { level: 2, name: 'Chaussettes de sport hautes rs 100' })).toBeInTheDocument()
    expect(screen.getByText('L’essentiel, vendu par lot')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Chaussettes de sport hautes rs 100 blanche lot de 3' })).toHaveAttribute('loading', 'lazy')
    expect(screen.getByText(/Après la session/)).toBeInTheDocument()
    expect(titresDesSections()).toEqual([
      'Mon choix',
      'Points forts',
      'Caractéristiques',
      'Entretien',
      'Impact carbone',
      'Tests et garantie',
    ])
  })

  it('propose les couleurs et choisit la première disponible, avec le prix du lot', () => {
    render(<MonMateriel />)

    const couleurs = groupe('Couleur')
    expect(couleurs.getAllByRole('radio')).toHaveLength(4)
    expect(couleurs.getByRole('radio', { name: 'noir (indisponible)' })).not.toBeChecked()
    expect(couleurs.getByRole('radio', { name: 'blanc' })).toBeChecked()
    expect(groupe('Taille').getByRole('radio', { name: '35/38' })).toBeChecked()
    expect(screen.getByText(/^3,79\s€$/)).toBeInTheDocument()
    expect(screen.getByText(/^Lot de 3 · 1,27\s€ l’unité$/)).toBeInTheDocument()
    expect(screen.getByText('En stock en ligne')).toBeInTheDocument()
  })

  it('met à jour le prix et la taille quand la couleur change', () => {
    render(<MonMateriel />)
    choisir('43/46 (indisponible)')
    expect(screen.getByText('Indisponible en ligne')).toBeInTheDocument()

    const imageAvant = screen.getByRole('img').getAttribute('src')

    choisir('blanc ultra')

    expect(screen.getByRole('img', { name: 'Chaussettes de sport hautes lot de 3, RS 100 blanc' })).not.toHaveAttribute('src', imageAvant)

    expect(screen.getByText(/^3,99\s€$/)).toBeInTheDocument()
    expect(groupe('Taille').getByRole('radio', { name: '35/38' })).toBeChecked()
    expect(screen.getByText('En stock en ligne')).toBeInTheDocument()
  })

  it('détaille l’impact carbone et la garantie', () => {
    render(<MonMateriel />)

    const impact = within(screen.getByRole('heading', { name: 'Impact carbone' }).closest('section'))
    expect(impact.getByText('1,45 kg CO₂e')).toBeInTheDocument()
    expect(impact.getByText('Utilisation').nextElementSibling).toHaveTextContent('0,44 kg CO₂e')
    expect(screen.getByText('Garantie : 1 an(s)')).toBeInTheDocument()
  })
})

describe('Mon matériel : produit technique', () => {
  it('change de gabarit, de sections et de discours pour l’autre produit', () => {
    render(<MonMateriel />)

    voirLeVelo()

    expect(screen.getByRole('heading', { level: 2, name: 'Vélo gravel SRAM Apex 1x12v, GRVL AF Beige' })).toBeInTheDocument()
    expect(screen.getByText('Fiche technique')).toBeInTheDocument()
    expect(screen.getByText(/Pour rejoindre le spot sans voiture/)).toBeInTheDocument()
    expect(titresDesSections()).toEqual([
      'Mon choix',
      'Composants et géométrie',
      'Caractéristiques',
      'Points forts',
      'Disponibilité en magasin et à l’atelier',
      'Entretien',
      'Tests et garantie',
    ])
    expect(screen.queryByRole('group', { name: 'Couleur' })).not.toBeInTheDocument()
  })

  it('affiche la remise, les composants repliés et la notice', () => {
    render(<MonMateriel />)
    voirLeVelo()

    expect(screen.getByText(/^1\s149,99\s€$/).parentElement).toHaveTextContent(/−15 % \(au lieu de 1\s349,99\s€\)/)
    expect(screen.queryByText(/^Lot de/)).not.toBeInTheDocument()
    const composants = screen.getByRole('heading', { name: 'Composants et géométrie' }).closest('section')
    expect(composants.querySelectorAll('details')).toHaveLength(14)
    expect(within(composants).getByText('FOURCHE CARBONE')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Notice du produit (PDF)' })).toHaveAttribute('href', expect.stringContaining('.pdf'))
    expect(screen.getByText(/Rangement : Stocker le vélo/)).toBeInTheDocument()
    expect(screen.getByText(/Garantie : 2 an\(s\)\. Garantie à vie pour le cadre/)).toBeInTheDocument()
  })

  it('montre la disponibilité par taille et repère la taille choisie', () => {
    render(<MonMateriel />)
    voirLeVelo()

    const lignes = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(lignes).toHaveLength(6)
    expect(lignes[0]).toHaveAttribute('aria-current', 'true')

    choisir('L')

    const ligneL = within(screen.getByRole('table')).getByRole('row', { name: /^L / })
    expect(ligneL).toHaveAttribute('aria-current', 'true')
    expect(ligneL).toHaveTextContent('18')
    expect(lignes[0]).not.toHaveAttribute('aria-current')
  })

  it('renvoie vers la fiche du produit sur decathlon.fr', () => {
    render(<MonMateriel />)

    expect(screen.getByRole('link', { name: 'Voir le produit sur decathlon.fr' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.decathlon\.fr\/p\//),
    )
  })
})
