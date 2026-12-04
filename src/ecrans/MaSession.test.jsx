import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MaSession from './MaSession.jsx'

const reponseJson = (corps, statut) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

const saisir = (libelle, valeur) => fireEvent.change(screen.getByLabelText(libelle), { target: { value: valeur } })
const MERCI = 'Merci ! Ta session est envoyée à Surfrider. Chaque réponse compte pour l’océan.'
const enregistrer = () => fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma session' }))

function remplirIdentite() {
  saisir('Pseudo', 'Lea_40')
  saisir('Ville', 'Hossegor')
  saisir('Spot', 'La Nord')
  saisir('Date', '2026-11-20')
  saisir('Heure de début de baignade', '08:15')
  saisir('Heure de fin de baignade', '09:45')
}

let faux

beforeEach(() => {
  localStorage.clear()
  faux = vi.fn()
  vi.stubGlobal('fetch', faux)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Ma session', () => {
  it('préremplit la date et les heures, pour une session d’une heure', () => {
    render(<MaSession />)

    expect(screen.getByLabelText('Date').value).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(screen.getByLabelText('Heure de début de baignade').value).toMatch(/^\d{2}:\d{2}$/)
    expect(screen.getByText('01:00')).toBeInTheDocument()
  })

  it('reprend le pseudo, la ville et le spot de la dernière session', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea_40', ville: 'Biarritz', spot: 'Grande Plage' }))

    render(<MaSession />)

    expect(screen.getByLabelText('Pseudo')).toHaveValue('lea_40')
    expect(screen.getByLabelText('Ville')).toHaveValue('Biarritz')
    expect(screen.getByLabelText('Spot')).toHaveValue('Grande Plage')
  })

  it('recalcule la durée quand les heures changent', () => {
    render(<MaSession />)

    saisir('Heure de début de baignade', '23:30')
    saisir('Heure de fin de baignade', '00:15')
    expect(screen.getByText('00:45')).toBeInTheDocument()

    saisir('Heure de fin de baignade', '')
    expect(screen.getByText('--:--')).toBeInTheDocument()
  })

  it('signale les champs manquants sans appeler l’API', () => {
    render(<MaSession />)

    enregistrer()

    expect(screen.getByRole('alert')).toHaveTextContent('Vérifie les champs signalés.')
    const pseudo = screen.getByLabelText('Pseudo')
    expect(pseudo).toHaveAttribute('aria-invalid', 'true')
    expect(pseudo).toHaveAccessibleDescription(/Oups, il manque ce champ\./)
    expect(screen.getByLabelText('Date')).not.toHaveAttribute('aria-invalid')
    expect(faux).not.toHaveBeenCalled()
  })

  it('envoie la session avec les coordonnées du spot, puis remercie', async () => {
    faux.mockResolvedValue(reponseJson({ session: { id: 'abc', pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByText(MERCI)).toHaveAttribute('role', 'status')
    const [chemin, options] = faux.mock.calls[0]
    expect(chemin).toBe('/api/sessions')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toMatchObject({
      pseudo: 'Lea_40',
      ville: 'Hossegor',
      spot: 'La Nord',
      latitude: 43.678,
      longitude: -1.446,
      date_session: '2026-11-20',
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
    expect(JSON.parse(localStorage.getItem('woovy.surfeur'))).toEqual({ pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' })
  })

  it('bloque le bouton pendant l’envoi', async () => {
    let repondre
    faux.mockReturnValue(new Promise((resolve) => (repondre = resolve)))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByRole('button', { name: 'Enregistrement…' })).toBeDisabled()
    repondre(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    await screen.findByText(MERCI)
  })

  it('propose une nouvelle session préremplie après un enregistrement', async () => {
    faux.mockResolvedValue(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()
    enregistrer()

    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer une autre session' }))

    expect(screen.getByLabelText('Pseudo')).toHaveValue('lea_40')
    expect(screen.getByLabelText('Spot')).toHaveValue('La Nord')
    expect(screen.queryByText(MERCI)).not.toBeInTheDocument()
  })

  it('affiche les erreurs renvoyées par l’API et garde la saisie', async () => {
    faux.mockResolvedValue(
      reponseJson({ erreur: 'Certains champs sont invalides.', champs: { date_session: 'La date ne peut pas être dans le futur.' } }, 400),
    )
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByRole('alert')).toHaveTextContent('Certains champs sont invalides.')
    expect(screen.getByLabelText('Date')).toHaveAccessibleDescription('La date ne peut pas être dans le futur.')
    expect(screen.getByLabelText('Pseudo')).toHaveValue('Lea_40')
    expect(screen.getByRole('button', { name: 'Enregistrer ma session' })).toBeEnabled()
  })

  it('affiche un message quand le réseau est coupé', async () => {
    faux.mockRejectedValue(new TypeError('Failed to fetch'))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Une erreur est survenue. Réessaie dans un instant.'))
  })

  it('suggère les villes et les spots connus', () => {
    const { container } = render(<MaSession />)
    saisir('Ville', 'Hossegor')

    const spot = screen.getByLabelText('Spot')
    const suggestions = [...container.querySelectorAll(`#${CSS.escape(spot.getAttribute('list'))} option`)]

    expect(suggestions.map((option) => option.value)).toEqual(['La Gravière', 'La Nord'])
  })
})

describe('Ma session : fréquentation, produits et milieu', () => {
  const cliquer = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
  const cocher = (nom) => fireEvent.click(screen.getByRole('checkbox', { name: nom }))

  it('affiche tous les champs de la fiche Surfrider', () => {
    render(<MaSession />)

    const frequentation = within(screen.getByRole('group', { name: 'Fréquentation sur le spot' }))
    for (const compteur of ['Baigneurs', 'Pratiquants nautiques', 'De pêche', 'De loisir', 'À voiles']) {
      expect(frequentation.getByLabelText(compteur)).toHaveValue(0)
    }
    expect(frequentation.getByRole('group', { name: 'Bateaux' })).toBeInTheDocument()

    const produits = within(screen.getByRole('group', { name: 'Produits utilisés aujourd’hui' }))
    expect(produits.getAllByRole('checkbox').map((caseACocher) => caseACocher.parentElement.textContent)).toEqual([
      'Crème solaire',
      'Parfum ou déodorant',
      'Crème hydratante',
      'Maquillage',
      'Essence',
      'Cigarette',
      'Engrais / pesticides',
      'Peintures',
      'Autre',
    ])
  })

  it('range l’essentiel d’un côté et les champs facultatifs sous « Plus de détails »', () => {
    const { container } = render(<MaSession />)

    const essentiel = within(container.querySelector('.session-essentiel'))
    expect(essentiel.getByLabelText('Pseudo')).toBeInTheDocument()
    expect(essentiel.getByRole('group', { name: 'Activité' })).toBeInTheDocument()

    const details = within(screen.getByRole('region', { name: 'Plus de détails (facultatif)' }))
    expect(details.getByRole('group', { name: 'Fréquentation sur le spot' })).toBeInTheDocument()
    expect(details.getByRole('group', { name: 'Produits utilisés aujourd’hui' })).toBeInTheDocument()
    expect(details.getByText('Observations sur le milieu')).toBeInTheDocument()
  })

  it('règle un compteur avec les boutons et la saisie, sans passer sous zéro', () => {
    render(<MaSession />)
    const baigneurs = screen.getByLabelText('Baigneurs')

    expect(screen.getByRole('button', { name: 'Diminuer : Baigneurs' })).toBeDisabled()
    cliquer('Augmenter : Baigneurs')
    cliquer('Augmenter : Baigneurs')
    cliquer('Diminuer : Baigneurs')
    expect(baigneurs).toHaveValue(1)

    fireEvent.change(baigneurs, { target: { value: '25' } })
    expect(baigneurs).toHaveValue(25)

    fireEvent.change(baigneurs, { target: { value: '99999' } })
    expect(baigneurs).toHaveValue(9999)
    expect(screen.getByRole('button', { name: 'Augmenter : Baigneurs' })).toBeDisabled()
  })

  it('demande de préciser le produit « Autre » seulement quand il est coché', () => {
    render(<MaSession />)
    expect(screen.queryByLabelText('Précise le produit')).not.toBeInTheDocument()

    cocher('Autre')
    expect(screen.getByLabelText('Précise le produit')).toBeInTheDocument()

    remplirIdentite()
    enregistrer()
    expect(screen.getByLabelText('Précise le produit')).toHaveAccessibleDescription('Oups, il manque ce champ.')
    expect(faux).not.toHaveBeenCalled()

    cocher('Autre')
    expect(screen.queryByLabelText('Précise le produit')).not.toBeInTheDocument()
  })

  it('replie les observations sur le milieu par défaut', () => {
    render(<MaSession />)

    const repli = screen.getByText('Observations sur le milieu').closest('details')

    expect(repli).not.toHaveAttribute('open')
    expect(within(repli).getByRole('group', { name: 'Pollution visible' })).toBeInTheDocument()
    expect(within(repli).getByRole('group', { name: 'Symptômes après la session' })).toBeInTheDocument()
  })

  it('choisit l’activité d’une touche, hors de la partie repliée, surf par défaut', () => {
    render(<MaSession />)

    const activite = screen.getByRole('group', { name: 'Activité' })
    expect(activite.closest('details')).toBeNull()
    expect(within(activite).getAllByRole('radio')).toHaveLength(7)
    expect(within(activite).getByRole('radio', { name: 'Surf' })).toBeChecked()
  })

  it('garde ouverte la partie repliée que le surfeur a dépliée', () => {
    render(<MaSession />)
    const repli = screen.getByText('Observations sur le milieu').closest('details')

    repli.open = true
    fireEvent(repli, new Event('toggle'))
    cocher('Déchets')

    expect(repli).toHaveAttribute('open')
  })

  it('ouvre les observations sur le milieu quand un de leurs champs est en erreur', async () => {
    faux.mockResolvedValue(
      reponseJson({ erreur: 'Certains champs sont invalides.', champs: { observations: 'Ce texte est trop long.' } }, 400),
    )
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    await screen.findByRole('alert')
    expect(screen.getByText('Observations sur le milieu').closest('details')).toHaveAttribute('open')
    expect(screen.getByLabelText('Remarques')).toHaveAccessibleDescription('Ce texte est trop long.')
  })

  it('reprend l’activité de la dernière session', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea_40', activite: 'paddle' }))

    render(<MaSession />)

    expect(screen.getByRole('radio', { name: 'Stand up paddle' })).toBeChecked()
  })

  it('envoie la fréquentation, les produits et les observations', async () => {
    faux.mockResolvedValue(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()

    cliquer('Augmenter : Baigneurs')
    cliquer('Augmenter : De pêche')
    cliquer('Augmenter : De pêche')
    cocher('Crème solaire')
    cocher('Autre')
    saisir('Précise le produit', 'wax')
    fireEvent.click(screen.getByRole('radio', { name: 'Bodyboard' }))
    cocher('Déchets')
    cocher('Mousse')
    cocher('Mousse')
    cocher('Otite')
    saisir('Remarques', 'Plastique sur la laisse de mer.')
    enregistrer()

    await screen.findByText(MERCI)
    expect(JSON.parse(faux.mock.calls[0][1].body)).toMatchObject({
      activite: 'bodyboard',
      baigneurs: 1,
      pratiquants_nautiques: 0,
      bateaux_peche: 2,
      bateaux_loisir: 0,
      bateaux_voile: 0,
      produits: ['creme_solaire', 'autre'],
      produit_autre: 'wax',
      pollutions: ['dechets'],
      symptomes: ['otite'],
      observations: 'Plastique sur la laisse de mer.',
    })
  })
})
