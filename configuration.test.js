import { describe, expect, it } from 'vitest'
import globals from 'globals'
import eslintConfig from './eslint.config.js'
import viteConfig from './vite.config.js'

function blocPour(fichiers) {
  return eslintConfig.find(
    (bloc) => JSON.stringify(bloc.files) === JSON.stringify(fichiers) && bloc.languageOptions,
  )
}

describe('configuration ESLint', () => {
  it('donne les globals du navigateur au front', () => {
    expect(blocPour(['src/**/*.{js,jsx}']).languageOptions.globals).toBe(globals.browser)
  })

  it('donne les globals de Node aux fonctions api/ et aux fichiers de configuration', () => {
    expect(blocPour(['api/**/*.js', '*.config.js']).languageOptions.globals).toBe(globals.node)
  })

  it('donne les globals de Vitest aux tests', () => {
    expect(blocPour(['**/*.test.{js,jsx}']).languageOptions.globals).toBe(globals.vitest)
  })
})

describe('configuration Vitest', () => {
  it('mesure la couverture du front, du back, du code partagé et de la configuration', () => {
    expect(viteConfig.test.coverage.include).toEqual([
      'src/**/*.{js,jsx}',
      'api/**/*.js',
      'partage/**/*.js',
      '*.config.js',
    ])
  })

  it('charge les matchers jest-dom avant les tests', () => {
    expect(viteConfig.test.setupFiles).toEqual(['./src/preparation-tests.js'])
  })

  it('ne lance pas les tests des worktrees rangés dans .claude/', () => {
    expect(viteConfig.test.exclude).toContain('.claude/**')
    expect(viteConfig.test.exclude).toContain('**/node_modules/**')
  })
})
