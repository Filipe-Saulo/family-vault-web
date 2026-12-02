import { describe, expect, it } from 'vitest'

import { formatCurrency, parseCurrencyInput } from './currency'

describe('parseCurrencyInput', () => {
    it('trata os dígitos como centavos', () => {
        expect(parseCurrencyInput('12345')).toBe(123.45)
    })

    it('ignora o que não é dígito, inclusive o texto já formatado', () => {
        expect(parseCurrencyInput(formatCurrency(123.45) + '6')).toBe(1234.56)
    })

    it('moeda sem casas (JPY) usa o dígito como unidade', () => {
        expect(parseCurrencyInput('1500', 'JPY')).toBe(1500)
    })

    it('apagar tudo volta 0', () => {
        expect(parseCurrencyInput('R$ ')).toBe(0)
    })
})

describe('formatCurrency', () => {
    const plain = (text: string) => text.replace(/\s/g, ' ')

    it('sem moeda usa BRL', () => {
        expect(plain(formatCurrency(79.9))).toBe('R$ 79,90')
    })

    it('formata na moeda informada', () => {
        expect(plain(formatCurrency(20, 'USD'))).toBe('US$ 20,00')
    })

    it('JPY não tem casas decimais', () => {
        expect(plain(formatCurrency(1500, 'JPY'))).toMatch(/1\.500$/)
        expect(formatCurrency(1500, 'JPY')).not.toContain(',')
    })
})
