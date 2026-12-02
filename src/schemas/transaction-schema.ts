import { z } from 'zod'

import i18n, { zodMessage as zm } from '../i18n'
import { todayLocalISO } from '../lib/date'
import { isCategoryCompatibleWithTransactionType } from '../lib/transaction-compatibility'
import type { ICategory } from '../types/category'
import type { ITransactionType } from '../types/transaction-type'

export const transactionBaseSchema = z.object({
    description: z
        .string()
        .min(3, zm('validation.descMin3'))
        .max(200, zm('validation.descMax200'))
        .trim(),
    amount: z.coerce
        .number()
        .positive(zm('validation.amountPositive'))
        .max(9999999.99, zm('validation.amountTooHigh')),
    transactionDate: z
        .string()
        .refine(
            (date) => /^\d{4}-\d{2}-\d{2}$/.test(date),
            zm('validation.dateInvalid'),
        )
        .refine((date) => date <= todayLocalISO(), zm('validation.dateFuture')),
    categoryId: z.coerce.number().positive(zm('validation.categoryRequired')),
    transactionTypeId: z.coerce
        .number()
        .positive(zm('validation.typeRequired')),
    // dono da transação: o admin escolhe na criação (a API exige); a edição
    // mantém o dono
    userId: z.string().optional(),
})

export type TransactionFormData = z.infer<typeof transactionBaseSchema>

export function buildTransactionSchema(
    categories: ICategory[],
    transactionTypes: ITransactionType[],
    { requireUser = false }: { requireUser?: boolean } = {},
) {
    return transactionBaseSchema.superRefine((data, ctx) => {
        if (requireUser && !data.userId) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.userRequired'),
                path: ['userId'],
            })
        }

        if (categories.length === 0 || transactionTypes.length === 0) return
        if (!data.categoryId || !data.transactionTypeId) return

        const category = categories.find(
            (c) => c.categoryId === data.categoryId,
        )
        const transactionType = transactionTypes.find(
            (t) => t.transactionTypeId === data.transactionTypeId,
        )
        if (!category || !transactionType) return

        if (
            !isCategoryCompatibleWithTransactionType(category, transactionType)
        ) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.typeIncompatible'),
                path: ['categoryId'],
            })
        }
    })
}

export const MAX_FIXED_DAY = 31
export const MAX_BUSINESS_DAY = 20

// recorrência mensal: sem data da transação (a API gera na data da regra) e
// o início pode estar no passado (nada retroativo é gerado)
export const recurringTransactionBaseSchema = z.object({
    description: transactionBaseSchema.shape.description,
    amount: transactionBaseSchema.shape.amount,
    categoryId: transactionBaseSchema.shape.categoryId,
    transactionTypeId: transactionBaseSchema.shape.transactionTypeId,
    userId: z.string().optional(),
    dayRule: z.enum(['FixedDay', 'BusinessDay']),
    dayValue: z.coerce
        .number()
        .int(zm('validation.dayValueInvalid'))
        .min(1, zm('validation.dayValueInvalid')),
    startDate: z
        .string()
        .refine(
            (date) => /^\d{4}-\d{2}-\d{2}$/.test(date),
            zm('validation.dateInvalid'),
        ),
    // campo vazio = sem data final
    endDate: z
        .string()
        .optional()
        .refine(
            (date) => !date || /^\d{4}-\d{2}-\d{2}$/.test(date),
            zm('validation.dateInvalid'),
        ),
})

export type RecurringTransactionFormData = z.infer<
    typeof recurringTransactionBaseSchema
>

export function buildRecurringTransactionSchema(
    categories: ICategory[],
    transactionTypes: ITransactionType[],
    { requireUser = false }: { requireUser?: boolean } = {},
) {
    return recurringTransactionBaseSchema.superRefine((data, ctx) => {
        if (requireUser && !data.userId) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.userRequired'),
                path: ['userId'],
            })
        }

        const maxDay =
            data.dayRule === 'BusinessDay' ? MAX_BUSINESS_DAY : MAX_FIXED_DAY
        if (data.dayValue > maxDay) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t(
                    data.dayRule === 'BusinessDay'
                        ? 'validation.businessDayRange'
                        : 'validation.fixedDayRange',
                ),
                path: ['dayValue'],
            })
        }

        if (data.endDate && data.endDate < data.startDate) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.endBeforeStart'),
                path: ['endDate'],
            })
        }

        if (categories.length === 0 || transactionTypes.length === 0) return
        if (!data.categoryId || !data.transactionTypeId) return

        const category = categories.find(
            (c) => c.categoryId === data.categoryId,
        )
        const transactionType = transactionTypes.find(
            (t) => t.transactionTypeId === data.transactionTypeId,
        )
        if (!category || !transactionType) return

        if (
            !isCategoryCompatibleWithTransactionType(category, transactionType)
        ) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.typeIncompatible'),
                path: ['categoryId'],
            })
        }
    })
}
