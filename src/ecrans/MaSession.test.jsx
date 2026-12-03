import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MaSession from './MaSession.jsx'

const reponseJson = (corps, statut) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

const saisir = (libelle, valeur) => fireEvent.change(screen.getByLabelText(libelle), { target: { value: valeur } })
const MERCI = 'Session enregistrée. Merci pour l’océan !'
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
    expect(pseudo).toHaveAccessibleDescription(/Ce champ est obligatoire\./)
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
