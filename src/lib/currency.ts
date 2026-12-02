import { getLocale } from '../i18n'

export const DEFAULT_CURRENCY = 'BRL'

const formatters = new Map<string, Intl.NumberFormat>()

// a moeda vem da API (campo ausente = BRL); o formato e as casas decimais
// seguem o idioma e a moeda (R$ 79,90 / R$79.90; JPY sem casas)
export function formatCurrency(
    value: number,
    currency: string = DEFAULT_CURRENCY,
): string {
    const locale = getLocale()
    const key = `${locale}|${currency}`
    let formatter = formatters.get(key)
    if (!formatter) {
        formatter = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency,
        })
        formatters.set(key, formatter)
    }
    return formatter.format(value)
}

// máscara de moeda igual à do app: os dígitos digitados são centavos
// ("12345" → 123,45); sem dígitos, volta 0. Em moeda sem casas (JPY) o
// dígito é a unidade
export function parseCurrencyInput(
    text: string,
    currency: string = DEFAULT_CURRENCY,
): number {
    const digits = text.replace(/\D/g, '')
    if (!digits) return 0
    const decimals = new Intl.NumberFormat('en', {
        style: 'currency',
        currency,
    }).resolvedOptions().maximumFractionDigits
    return Number(digits) / 10 ** (decimals ?? 2)
}
