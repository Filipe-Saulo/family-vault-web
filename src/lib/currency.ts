import { getLocale } from '../i18n'

// a moeda é sempre BRL; só o formato segue o idioma (R$ 79,90 / R$79.90)
export function formatCurrency(value: number): string {
    return new Intl.NumberFormat(getLocale(), {
        style: 'currency',
        currency: 'BRL',
    }).format(value)
}

// máscara de moeda igual à do app: os dígitos digitados são centavos
// ("12345" → 123,45); sem dígitos, volta 0
export function parseCurrencyInput(text: string): number {
    const digits = text.replace(/\D/g, '')
    return digits ? Number(digits) / 100 : 0
}
