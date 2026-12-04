import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CasesACocher from './CasesACocher.jsx'

const LIBELLES = { surf: 'Surf', nage: 'Nage' }
const afficher = (proprietes) => {
  const onChange = vi.fn()
  render(<CasesACocher legende="Activité" codes={['surf', 'nage']} libelles={LIBELLES} onChange={onChange} {...proprietes} />)
  return onChange
}

describe('CasesACocher', () => {
  it('coche et décoche en renvoyant la nouvelle liste', () => {
    const onChange = afficher({ cochees: ['nage'] })

    fireEvent.click(screen.getByRole('checkbox', { name: 'Surf' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Nage' }))

    expect(onChange.mock.calls).toEqual([[['nage', 'surf']], [[]]])
  })

  it('n’accepte qu’un choix en mode unique', () => {
    const onChange = afficher({ cochees: ['surf'], unique: true, nom: 'activite' })

    expect(screen.getByRole('group', { name: 'Activité' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Surf' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Nage' })).toHaveAttribute('name', 'activite')

    fireEvent.click(screen.getByRole('radio', { name: 'Nage' }))

    expect(onChange).toHaveBeenCalledWith('nage')
  })
})
