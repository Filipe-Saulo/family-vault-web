import { afterEach, describe, expect, it } from 'vitest'

import i18n from '../i18n'
import { describeDayRule } from './recurrence-rule'

afterEach(async () => {
    await i18n.changeLanguage('pt-BR')
})

describe('describeDayRule', () => {
    it('dia fixo em português', () => {
        expect(describeDayRule('FixedDay', 5)).toBe('todo dia 5')
    })

    it('dia útil em português', () => {
        expect(describeDayRule('BusinessDay', 5)).toBe('5º dia útil')
    })

    it('dia fixo e dia útil em inglês, com ordinal', async () => {
        await i18n.changeLanguage('en')
        expect(describeDayRule('FixedDay', 31)).toBe('day 31 of every month')
        expect(describeDayRule('BusinessDay', 1)).toBe('1st business day')
        expect(describeDayRule('BusinessDay', 2)).toBe('2nd business day')
        expect(describeDayRule('BusinessDay', 3)).toBe('3rd business day')
        expect(describeDayRule('BusinessDay', 5)).toBe('5th business day')
    })
})
