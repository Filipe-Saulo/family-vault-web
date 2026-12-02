import api from '../../api'
import type { IBaseResponse, IPagedResult } from '../../types/base-response'
import type {
    ICreateRecurringTransactionRequest,
    IRecurringTransaction,
    IRecurringTransactionQueryRequest,
    IUpdateRecurringTransactionRequest,
} from '../../types/transaction'

const BASE = '/recurring-transaction'

export const recurringTransactionsService = {
    create: async (
        data: ICreateRecurringTransactionRequest,
    ): Promise<IBaseResponse<IRecurringTransaction>> => {
        const response = await api.post<IBaseResponse<IRecurringTransaction>>(
            BASE,
            data,
        )
        return response.data
    },

    list: async (
        query?: IRecurringTransactionQueryRequest,
    ): Promise<IBaseResponse<IPagedResult<IRecurringTransaction>>> => {
        const response = await api.get<
            IBaseResponse<IPagedResult<IRecurringTransaction>>
        >(BASE, { params: query })
        return response.data
    },

    getById: async (
        id: number,
    ): Promise<IBaseResponse<IRecurringTransaction>> => {
        const response = await api.get<IBaseResponse<IRecurringTransaction>>(
            `${BASE}/${id}`,
        )
        return response.data
    },

    // a edição não manda userId (o dono não muda)
    update: async (
        id: number,
        data: IUpdateRecurringTransactionRequest,
    ): Promise<IBaseResponse<IRecurringTransaction>> => {
        const response = await api.put<IBaseResponse<IRecurringTransaction>>(
            `${BASE}/${id}`,
            data,
        )
        return response.data
    },

    pause: async (
        id: number,
    ): Promise<IBaseResponse<IRecurringTransaction>> => {
        const response = await api.post<IBaseResponse<IRecurringTransaction>>(
            `${BASE}/${id}/pause`,
        )
        return response.data
    },

    resume: async (
        id: number,
    ): Promise<IBaseResponse<IRecurringTransaction>> => {
        const response = await api.post<IBaseResponse<IRecurringTransaction>>(
            `${BASE}/${id}/resume`,
        )
        return response.data
    },

    delete: async (id: number): Promise<IBaseResponse<{ message: string }>> => {
        const response = await api.delete<IBaseResponse<{ message: string }>>(
            `${BASE}/${id}`,
        )
        return response.data
    },
}
