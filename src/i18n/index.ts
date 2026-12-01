import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import { queryClient } from '../lib/react-query-client'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export type Language = 'pt-BR' | 'en'
export type LanguagePreference = 'system' | Language

export const LANGUAGE_STORAGE_KEY = 'language'

function isPreference(value: unknown): value is LanguagePreference {
    return value === 'system' || value === 'pt-BR' || value === 'en'
}

export function getLanguagePreference(): LanguagePreference {
    try {
        const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
        return isPreference(stored) ? stored : 'system'
    } catch {
        return 'system'
    }
}

// `system` segue o navegador: en* -> en; qualquer outro -> pt-BR
export function resolveLanguage(preference: LanguagePreference): Language {
    if (preference !== 'system') return preference
    const browser =
        typeof navigator !== 'undefined' ? (navigator.language ?? '') : ''
    return browser.toLowerCase().startsWith('en') ? 'en' : 'pt-BR'
}

const detector = new LanguageDetector()
detector.addDetector({
    name: 'preference',
    lookup: () => resolveLanguage(getLanguagePreference()),
})

void i18n
    .use(detector)
    .use(initReactI18next)
    .init({
        resources: {
            'pt-BR': { translation: ptBR },
            en: { translation: en },
        },
        supportedLngs: ['pt-BR', 'en'],
        fallbackLng: 'pt-BR',
        detection: { order: ['preference'], caches: [] },
        interpolation: { escapeValue: false },
        returnNull: false,
    })

// locale do Intl/datas para o idioma efetivo (a moeda continua BRL)
export function getLocale(): 'pt-BR' | 'en-US' {
    return i18n.language === 'en' ? 'en-US' : 'pt-BR'
}

function applyHtmlLang() {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = i18n.language === 'en' ? 'en' : 'pt-BR'
    }
}

applyHtmlLang()

i18n.on('languageChanged', () => {
    applyHtmlLang()
    // mensagens e dados localizados voltam no idioma novo
    void queryClient.invalidateQueries()
})

// mensagem do zod resolvida na hora da validação, no idioma efetivo
export function zodMessage(key: string, options?: Record<string, unknown>) {
    return { error: () => i18n.t(key, options) }
}

const listeners = new Set<() => void>()

export function subscribeLanguagePreference(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function setLanguagePreference(preference: LanguagePreference) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, preference)
    void i18n.changeLanguage(resolveLanguage(preference))
    listeners.forEach((listener) => listener())
}

export default i18n
