import { describe, expect, it } from 'vitest'

import {
    buildRecurringTransactionSchema,
    buildTransactionSchema,
    transactionBaseSchema,
} from './transaction-schema'

const valid = {
    description: 'Mercado',
    amount: '10.50',
    transactionDate: '2020-01-01',
    categoryId: '1',
    transactionTypeId: '1',
}

describe('transactionBaseSchema', () => {
    it('aceita valor maior que zero', () => {
        expect(transactionBaseSchema.safeParse(valid).success).toBe(true)
    })

    it.each(['0', '-5'])('rejeita valor %s com mensagem em português', (v) => {
        const result = transactionBaseSchema.safeParse({ ...valid, amount: v })
        expect(result.success).toBe(false)
        expect(result.error?.issues[0].message).toBe(
            'Valor deve ser maior que zero',
        )
    })
})

describe('buildTransactionSchema', () => {
    it('exige o usuário na criação', () => {
        const result = buildTransactionSchema([], [], {
            requireUser: true,
        }).safeParse(valid)
        expect(result.success).toBe(false)
        expect(result.error?.issues[0].path).toEqual(['userId'])
    })

    it('aceita a criação com usuário', () => {
        const schema = buildTransactionSchema([], [], { requireUser: true })
        expect(schema.safeParse({ ...valid, userId: 'u1' }).success).toBe(true)
    })

    it('não exige o usuário na edição', () => {
        expect(buildTransactionSchema([], []).safeParse(valid).success).toBe(
            true,
        )
    })
})

describe('buildRecurringTransactionSchema', () => {
    const recurring = {
        description: 'Salário',
        amount: '1000',
        categoryId: '1',
        transactionTypeId: '2',
        dayRule: 'FixedDay',
        dayValue: '5',
        startDate: '2020-01-01',
        userId: 'u1',
    }
    const build = (requireUser = true) =>
        buildRecurringTransactionSchema([], [], { requireUser })

    it('aceita dia fixo, início no passado e sem data final', () => {
        expect(build().safeParse(recurring).success).toBe(true)
    })

    it('exige o usuário na criação, não na edição', () => {
        const { userId: _u, ...semUsuario } = recurring
        const result = build().safeParse(semUsuario)
        expect(result.error?.issues[0].path).toEqual(['userId'])
        expect(build(false).safeParse(semUsuario).success).toBe(true)
    })

    it.each([
        ['FixedDay', '31', true],
        ['FixedDay', '32', false],
        ['FixedDay', '0', false],
        ['BusinessDay', '20', true],
        ['BusinessDay', '21', false],
    ])('regra %s dia %s válido=%s', (dayRule, dayValue, ok) => {
        const result = build().safeParse({ ...recurring, dayRule, dayValue })
        expect(result.success).toBe(ok)
        if (!ok) expect(result.error?.issues[0].path).toEqual(['dayValue'])
    })

    it('rejeita data final antes do início', () => {
        const result = build().safeParse({
            ...recurring,
            endDate: '2019-12-31',
        })
        expect(result.success).toBe(false)
        expect(result.error?.issues[0].path).toEqual(['endDate'])
    })

    it('data final vazia ou igual ao início passa', () => {
        expect(build().safeParse({ ...recurring, endDate: '' }).success).toBe(
            true,
        )
        expect(
            build().safeParse({ ...recurring, endDate: '2020-01-01' }).success,
        ).toBe(true)
    })

    it('rejeita regra desconhecida', () => {
        expect(
            build().safeParse({ ...recurring, dayRule: 'Weekly' }).success,
        ).toBe(false)
    })
})
