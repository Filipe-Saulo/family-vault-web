import api from '../../api'
import type { IBaseResponse } from '../../types/base-response'
import type { ICurrency } from '../../types/currency'

export const currencyService = {
    list: async (): Promise<IBaseResponse<ICurrency[]>> => {
        const response = await api.get<IBaseResponse<ICurrency[]>>('/currency')
        return response.data
    },
}
