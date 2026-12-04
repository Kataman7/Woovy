import { act, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

it("monte l'application dans l'élément #root", async () => {
  document.body.innerHTML = '<div id="root"></div>'

  await act(async () => {
    await import('./main.jsx')
  })

  expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
})
