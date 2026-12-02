import type { ICategory } from './category'
import type { ITransactionType } from './transaction-type'

export interface ICreateTransactionRequest {
    description: string
    amount: number
    transactionDate: string // YYYY-MM-DD
    categoryId: number
    transactionTypeId: number
}

export interface IUpdateTransactionRequest {
    description: string
    amount: number
    transactionDate: string // YYYY-MM-DD
    categoryId: number
    transactionTypeId: number
}

export interface ITransaction {
    transactionId: number
    description: string
    amount: number
    currency?: string // ausente = BRL
    originalAmount?: number | null // só quando veio de conta em outra moeda
    originalCurrency?: string | null
    transactionDate: string
    userId: string
    category: ICategory
    transactionType: ITransactionType
    createdAt: string
    updatedAt?: string
    recurringTransactionId?: number | null // veio de uma recorrência
}
export interface ITransactionQueryRequest {
    pageNumber?: number
    pageSize?: number
    userId?: string
    categoryId?: number
    transactionTypeId?: number
    description?: string // contém
    startDate?: string // YYYY-MM-DD
    endDate?: string // YYYY-MM-DD, inclui o dia inteiro
    minAmount?: number
    maxAmount?: number
}

export type RecurringDayRule = 'FixedDay' | 'BusinessDay'
export type RecurringStatus = 'Active' | 'Paused' | 'Ended'

export interface IRecurringTransactionRequest {
    description: string
    amount: number
    categoryId: number
    transactionTypeId: number
    dayRule: RecurringDayRule
    dayValue: number // FixedDay 1-31; BusinessDay 1-20
    startDate: string // YYYY-MM-DD
    endDate?: string | null // YYYY-MM-DD
}

export interface ICreateRecurringTransactionRequest extends IRecurringTransactionRequest {
    userId: string // obrigatório para o Administrator
}

export type IUpdateRecurringTransactionRequest = IRecurringTransactionRequest

export interface IRecurringTransaction {
    recurringTransactionId: number
    userId: string
    description: string
    amount: number
    currency?: string // ausente = BRL
    dayRule: RecurringDayRule
    dayValue: number
    startDate: string
    endDate?: string | null
    status: RecurringStatus
    pausedReason?: string | null // ex.: CategoryUnavailable
    nextOccurrenceDate?: string | null
    category: ICategory
    transactionType: ITransactionType
    createdAt: string
    updatedAt?: string
}

export interface IRecurringTransactionQueryRequest {
    pageNumber?: number
    pageSize?: number
    status?: RecurringStatus
}
