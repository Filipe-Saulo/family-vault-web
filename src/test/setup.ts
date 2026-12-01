import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

import i18n from '../i18n'

// os testes procuram texto em português: o idioma padrão deles é pt-BR
beforeEach(async () => {
    if (i18n.language !== 'pt-BR') await i18n.changeLanguage('pt-BR')
})

afterEach(() => cleanup())
