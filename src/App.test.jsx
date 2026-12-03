import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom'; // C'est cette ligne qui corrige ton erreur
import App from './App';

describe('App', () => {
  it('affiche le titre et le lien', () => {
    render(<App />);
    expect(screen.getByText(/Woovy - Session de surf/i)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://open-meteo.com/');
  });
});