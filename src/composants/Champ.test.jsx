import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Champ from './Champ.jsx'

describe('Champ', () => {
  it('relie le libellé, l’aide et l’erreur au champ de saisie', () => {
    render(<Champ libelle="Pseudo" aide="Sans mot de passe" erreur="Champ requis" />)

    const saisie = screen.getByLabelText('Pseudo')
    expect(saisie).toHaveAttribute('aria-invalid', 'true')
    expect(saisie).toHaveAccessibleDescription('Sans mot de passe Champ requis')
  })

  it('déduplique les suggestions du datalist sans avertissement React', () => {
    const espion = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <Champ libelle="Spot" suggestions={['Grande Plage', 'La Nord', 'Grande Plage']} />,
    )

    const options = [...container.querySelectorAll('datalist option')].map((el) => el.value)
    expect(options).toEqual(['Grande Plage', 'La Nord'])
    expect(espion).not.toHaveBeenCalled()
    espion.mockRestore()
  })
})
