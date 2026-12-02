import { beforeEach, describe, expect, it, vi } from 'vitest'

import api from '../../api'
import { recurringTransactionsService } from './recurring-transactions-service'

vi.mock('../../api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    },
}))

const mocked = vi.mocked(api)

describe('recurringTransactionsService', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mocked.get.mockResolvedValue({ data: { data: {} } })
        mocked.post.mockResolvedValue({ data: { data: {} } })
        mocked.put.mockResolvedValue({ data: { data: {} } })
        mocked.delete.mockResolvedValue({ data: { data: {} } })
    })

    it('lista com paginação e status em /recurring-transaction', async () => {
        const query = { pageNumber: 2, pageSize: 20, status: 'Paused' as const }
        await recurringTransactionsService.list(query)
        expect(mocked.get).toHaveBeenCalledWith('/recurring-transaction', {
            params: query,
        })
    })

    it('busca por id', async () => {
        await recurringTransactionsService.getById(7)
        expect(mocked.get).toHaveBeenCalledWith('/recurring-transaction/7')
    })

    it('cria mandando o userId', async () => {
        const body = {
            userId: 'u1',
            description: 'Salário',
            amount: 100,
            categoryId: 1,
            transactionTypeId: 2,
            dayRule: 'BusinessDay' as const,
            dayValue: 5,
            startDate: '2026-12-01',
        }
        await recurringTransactionsService.create(body)
        expect(mocked.post).toHaveBeenCalledWith('/recurring-transaction', body)
    })

    it('edita em PUT por id', async () => {
        const body = {
            description: 'Aluguel',
            amount: 50,
            categoryId: 1,
            transactionTypeId: 1,
            dayRule: 'FixedDay' as const,
            dayValue: 31,
            startDate: '2026-12-01',
            endDate: null,
        }
        await recurringTransactionsService.update(3, body)
        expect(mocked.put).toHaveBeenCalledWith(
            '/recurring-transaction/3',
            body,
        )
    })

    it('pausa, retoma e apaga pelas rotas do contrato', async () => {
        await recurringTransactionsService.pause(3)
        await recurringTransactionsService.resume(3)
        await recurringTransactionsService.delete(3)
        expect(mocked.post).toHaveBeenCalledWith(
            '/recurring-transaction/3/pause',
        )
        expect(mocked.post).toHaveBeenCalledWith(
            '/recurring-transaction/3/resume',
        )
        expect(mocked.delete).toHaveBeenCalledWith('/recurring-transaction/3')
    })
})
