import { useQuery } from '@tanstack/react-query'
import { Filter, Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AppShell } from '../components/AppShell'
import RecurringTransactionsView from '../components/Transactions/RecurringTransactionsView'
import TransactionForm from '../components/Transactions/TransactionForm'
import TransactionList from '../components/Transactions/TransactionList'
import { Button } from '../components/ui/button'
import { FilterPanel } from '../components/ui/common/FilterPanel'
import { PageHeader } from '../components/ui/common/PageHeader'
import { PageState } from '../components/ui/common/PageState'
import { Pagination } from '../components/ui/common/Pagination'
import { useAuth } from '../contexts/AuthContext'
import { useCrudMutations } from '../hooks/use-crud-mutations'
import { queryKeys } from '../lib/query-keys'
import type { TransactionFormData } from '../schemas/transaction-schema'
import { transactionsService } from '../services/transactions/transactions-service'
import type {
    ITransaction,
    ITransactionQueryRequest,
} from '../types/transaction'

function Transactions() {
    const { t } = useTranslation()
    const { userId, roles, permissions } = useAuth()
    const [view, setView] = useState<'transactions' | 'recurring'>(
        'transactions',
    )
    const [showForm, setShowForm] = useState(false)
    const [editingTransaction, setEditingTransaction] =
        useState<ITransaction | null>(null)
    const [filters, setFilters] = useState<ITransactionQueryRequest>({
        pageNumber: 1,
        pageSize: 20,
    })
    const [searchTerm, setSearchTerm] = useState('')
    const [showFilterPanel, setShowFilterPanel] = useState(false)

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: queryKeys.transactions.list(filters),
        queryFn: () => transactionsService.list(filters),
    })

    const transactions = data?.data?.items || []
    const pagingInfo = data?.data

    const {
        createMutation,
        updateMutation,
        deleteMutation,
        isSaving,
        deletingId,
    } = useCrudMutations({
        service: transactionsService,
        messages: {
            created: t('transactions.created'),
            updated: t('transactions.updated'),
            deleted: t('transactions.deleted'),
        },
        invalidate: [queryKeys.transactions.all, queryKeys.dashboard.all],
        onSaved: () => handleBackToList(),
        onDeleted: () => {
            // excluiu o último item da página: volta uma
            if (
                transactions.length === 1 &&
                (pagingInfo?.pageNumber ?? 1) > 1
            ) {
                handlePageChange(pagingInfo!.pageNumber - 1)
            }
        },
    })

    const handleAddTransaction = () => setShowForm(true)
    const handleEditTransaction = (transaction: ITransaction) => {
        setEditingTransaction(transaction)
        setShowForm(true)
    }
    const handleBackToList = () => {
        setShowForm(false)
        setEditingTransaction(null)
    }
    const handleSubmit = (formData: TransactionFormData) => {
        if (editingTransaction) {
            // a edição não troca o dono
            const { userId: _owner, ...data } = formData
            updateMutation.mutate({
                id: editingTransaction.transactionId,
                data,
            })
        } else {
            createMutation.mutate(formData)
        }
    }
    const handleDeleteTransaction = (transactionId: number) =>
        deleteMutation.mutate(transactionId)

    const handleApplySearch = () => {
        setFilters((prev) => ({
            ...prev,
            pageNumber: 1,
            description: searchTerm || undefined,
        }))
    }

    const handleClearFilters = () => {
        setSearchTerm('')
        setFilters({ pageNumber: 1, pageSize: 20 })
    }

    const handlePageChange = (pageNumber: number) => {
        setFilters((prev) => ({ ...prev, pageNumber }))
    }

    const views = ['transactions', 'recurring'] as const

    return (
        <AppShell>
            <div
                role="group"
                aria-label={t('recurring.tabs.label')}
                className="mb-4 inline-flex gap-1 rounded-lg border bg-muted p-1"
            >
                {views.map((v) => (
                    <Button
                        key={v}
                        size="sm"
                        variant={view === v ? 'default' : 'ghost'}
                        aria-pressed={view === v}
                        onClick={() => setView(v)}
                    >
                        {t(`recurring.tabs.${v}`)}
                    </Button>
                ))}
            </div>

            {view === 'recurring' ? (
                <RecurringTransactionsView />
            ) : (
                <div className="bg-card rounded-lg shadow">
                    <PageHeader
                        title={
                            showForm
                                ? editingTransaction
                                    ? t('transactions.editTitle')
                                    : t('transactions.newTitle')
                                : t('transactions.title')
                        }
                        description={
                            showForm
                                ? editingTransaction
                                    ? t('transactions.editDescription')
                                    : t('transactions.newDescription')
                                : t('transactions.description')
                        }
                        onBack={showForm ? handleBackToList : undefined}
                        backDisabled={isSaving}
                        actions={
                            !showForm && (
                                <>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            setShowFilterPanel(!showFilterPanel)
                                        }
                                    >
                                        <Filter className="mr-2 h-4 w-4" />
                                        {t('common.filters')}
                                    </Button>

                                    <Button
                                        onClick={handleAddTransaction}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Plus className="mr-2 h-4 w-4" />
                                        )}
                                        {t('transactions.newTitle')}
                                    </Button>
                                </>
                            )
                        }
                    />

                    {!showForm && showFilterPanel && (
                        <div className="border-b p-4 bg-muted/30">
                            <FilterPanel
                                title={t('transactions.filterTitle')}
                                searchValue={searchTerm}
                                onSearchValueChange={setSearchTerm}
                                onSearch={handleApplySearch}
                                onClear={handleClearFilters}
                                onClose={() => setShowFilterPanel(false)}
                            />
                        </div>
                    )}

                    <div className="p-6">
                        {showForm ? (
                            <TransactionForm
                                initialData={editingTransaction ?? undefined}
                                onSubmit={handleSubmit}
                                onCancel={handleBackToList}
                                isLoading={isSaving}
                            />
                        ) : (
                            <PageState
                                isLoading={isLoading}
                                isError={!!error}
                                isEmpty={transactions.length === 0}
                                emptyTitle={t('transactions.emptyTitle')}
                                emptyDescription={t(
                                    'transactions.emptyDescription',
                                )}
                                emptyAction={
                                    <Button onClick={handleAddTransaction}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        {t('transactions.newTitle')}
                                    </Button>
                                }
                                errorAction={
                                    <Button
                                        variant="outline"
                                        onClick={() => refetch()}
                                    >
                                        {t('common.tryAgain')}
                                    </Button>
                                }
                            >
                                <TransactionList
                                    transactions={transactions}
                                    onEditTransaction={handleEditTransaction}
                                    onDeleteTransaction={
                                        handleDeleteTransaction
                                    }
                                    deletingId={deletingId}
                                    currentUserId={userId}
                                    roles={roles}
                                    permissions={permissions}
                                />

                                {pagingInfo && (
                                    <Pagination
                                        pageNumber={pagingInfo.pageNumber}
                                        pageSize={pagingInfo.pageSize}
                                        totalCount={pagingInfo.totalCount}
                                        itemCount={transactions.length}
                                        itemLabel={t('transactions.itemLabel')}
                                        onPageChange={handlePageChange}
                                    />
                                )}
                            </PageState>
                        )}
                    </div>
                </div>
            )}
        </AppShell>
    )
}

export default Transactions
