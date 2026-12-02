import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { currencyService } from '../../services/currency/currency-service'
import UserForm from './UserForm'

vi.mock('../../services/currency/currency-service', () => ({
    currencyService: {
        list: vi.fn().mockResolvedValue({
            data: [
                { code: 'BRL', decimals: 2 },
                { code: 'USD', decimals: 2 },
            ],
        }),
    },
}))

const PHONE_ERROR = 'Telefone é obrigatório para Usuário'

function renderForm() {
    render(
        <StrictMode>
            <QueryClientProvider client={new QueryClient()}>
                <UserForm onSubmit={vi.fn()} onCancel={vi.fn()} />
            </QueryClientProvider>
        </StrictMode>,
    )
}

describe('UserForm (cadastro)', () => {
    it('abre sem erro de telefone na tela', async () => {
        renderForm()
        // deixa o efeito do papel e a validação assíncrona terminarem
        await act(async () => {})
        expect(screen.queryByText(PHONE_ERROR)).toBeNull()
    })

    it('mostra o erro de telefone depois de tocar no campo', async () => {
        renderForm()
        const phone = screen.getByPlaceholderText(/telefone|\(\d/i)
        fireEvent.focus(phone)
        fireEvent.blur(phone)
        expect(await screen.findByText(PHONE_ERROR)).toBeTruthy()
    })

    it('no cadastro não mostra o campo de moeda', () => {
        renderForm()
        expect(screen.queryByText('Moeda')).toBeNull()
    })
})

describe('UserForm (edição)', () => {
    it('mostra o campo de moeda do usuário', async () => {
        render(
            <QueryClientProvider client={new QueryClient()}>
                <UserForm
                    initialData={{
                        userId: '1',
                        firstName: 'Ana',
                        lastName: 'Ribeiro',
                        fullName: 'Ana Ribeiro',
                        phoneNumber: null,
                        email: 'ana@example.com',
                        age: 34,
                        role: 'User',
                        currency: 'USD',
                    }}
                    onSubmit={vi.fn()}
                    onCancel={vi.fn()}
                />
            </QueryClientProvider>,
        )
        expect(screen.getByText('Moeda')).toBeInTheDocument()
        expect(await screen.findByText('USD')).toBeInTheDocument()
        expect(currencyService.list).toHaveBeenCalled()
    })
})
