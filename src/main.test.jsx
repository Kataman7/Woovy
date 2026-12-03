import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'

it("monte l'application dans l'élément #root", async () => {
  document.body.innerHTML = '<div id="root"></div>'

  await import('./main.jsx')

  expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
})
