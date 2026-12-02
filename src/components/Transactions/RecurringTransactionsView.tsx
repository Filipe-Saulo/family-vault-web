import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { useCrudMutations } from '../../hooks/use-crud-mutations'
import { extractApiErrorMessage } from '../../lib/api-error'
import { queryKeys } from '../../lib/query-keys'
import type { RecurringTransactionFormData } from '../../schemas/transaction-schema'
import { recurringTransactionsService } from '../../services/recurring-transactions/recurring-transactions-service'
import { usersService } from '../../services/users/users-service'
import type {
    IRecurringTransaction,
    IRecurringTransactionQueryRequest,
    RecurringStatus,
} from '../../types/transaction'
import { Button } from '../ui/button'
import { PageHeader } from '../ui/common/PageHeader'
import { PageState } from '../ui/common/PageState'
import { Pagination } from '../ui/common/Pagination'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select'
import RecurringTransactionForm from './RecurringTransactionForm'
import RecurringTransactionList from './RecurringTransactionList'

const ALL = 'all'
const STATUSES: RecurringStatus[] = ['Active', 'Paused', 'Ended']

export default function RecurringTransactionsView() {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    const [showForm, setShowForm] = useState(false)
    const [editing, setEditing] = useState<IRecurringTransaction | null>(null)
    const [filters, setFilters] = useState<IRecurringTransactionQueryRequest>({
        pageNumber: 1,
        pageSize: 20,
    })

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: queryKeys.recurringTransactions.list(filters),
        queryFn: () => recurringTransactionsService.list(filters),
    })

    const items = data?.data?.items || []
    const pagingInfo = data?.data

    // a API devolve só o userId do dono; o nome vem do lookup de usuários
    // (100 é o máximo por página da API)
    const { data: usersData } = useQuery({
        queryKey: ['users', 'lookup'],
        queryFn: () => usersService.list({ pageSize: 100 }),
    })
    const userNames = useMemo(
        () =>
            Object.fromEntries(
                (usersData?.data?.items ?? []).map((u) => [
                    u.userId,
                    u.fullName,
                ]),
            ),
        [usersData],
    )

    const handlePageChange = (pageNumber: number) =>
        setFilters((prev) => ({ ...prev, pageNumber }))

    const handleBackToList = () => {
        setShowForm(false)
        setEditing(null)
    }

    const {
        createMutation,
        updateMutation,
        deleteMutation,
        isSaving,
        deletingId,
    } = useCrudMutations({
        service: recurringTransactionsService,
        messages: {
            created: t('recurring.created'),
            updated: t('recurring.updated'),
            deleted: t('recurring.deleted'),
        },
        // o que já foi lançado continua: a lista de transações não muda
        invalidate: [queryKeys.recurringTransactions.all],
        onSaved: handleBackToList,
        onDeleted: () => {
            if (items.length === 1 && (pagingInfo?.pageNumber ?? 1) > 1) {
                handlePageChange(pagingInfo!.pageNumber - 1)
            }
        },
    })

    const toggleMutation = useMutation({
        mutationFn: ({
            id,
            action,
        }: {
            id: number
            action: 'pause' | 'resume'
        }) => recurringTransactionsService[action](id),
        onSuccess: (response, { action }) => {
            toast.success(
                response?.message ??
                    t(
                        action === 'pause'
                            ? 'recurring.paused'
                            : 'recurring.resumed',
                    ),
            )
            void queryClient.invalidateQueries({
                queryKey: queryKeys.recurringTransactions.all,
            })
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
    })
    const togglingId = toggleMutation.isPending
        ? toggleMutation.variables.id
        : undefined

    const handleSubmit = (formData: RecurringTransactionFormData) => {
        const { userId, endDate, ...rest } = formData
        const body = { ...rest, endDate: endDate || null }
        if (editing) {
            // a edição não troca o dono
            updateMutation.mutate({
                id: editing.recurringTransactionId,
                data: body,
            })
        } else {
            createMutation.mutate({ ...body, userId: userId! })
        }
    }

    const handleStatusChange = (value: string) =>
        setFilters((prev) => ({
            ...prev,
            pageNumber: 1,
            status: value === ALL ? undefined : (value as RecurringStatus),
        }))

    const handleAdd = () => setShowForm(true)

    return (
        <div className="bg-card rounded-lg shadow">
            <PageHeader
                title={
                    showForm
                        ? editing
                            ? t('recurring.editTitle')
                            : t('recurring.newTitle')
                        : t('recurring.title')
                }
                description={
                    showForm
                        ? editing
                            ? t('recurring.editDescription')
                            : t('recurring.newDescription')
                        : t('recurring.description')
                }
                onBack={showForm ? handleBackToList : undefined}
                backDisabled={isSaving}
                actions={
                    !showForm && (
                        <Button onClick={handleAdd} disabled={isLoading}>
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Plus className="mr-2 h-4 w-4" />
                            )}
                            {t('recurring.newTitle')}
                        </Button>
                    )
                }
            />

            {!showForm && (
                <div className="flex flex-wrap items-center gap-4 border-b p-4 bg-muted/30">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                            {t('recurring.statusFilter')}
                        </span>
                        <Select
                            value={filters.status ?? ALL}
                            onValueChange={handleStatusChange}
                        >
                            <SelectTrigger
                                className="w-44"
                                aria-label={t('recurring.statusFilter')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('recurring.allStatuses')}
                                </SelectItem>
                                {STATUSES.map((status) => (
                                    <SelectItem key={status} value={status}>
                                        {t(`recurring.statusValue.${status}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            )}

            <div className="p-6">
                {showForm ? (
                    <RecurringTransactionForm
                        initialData={editing ?? undefined}
                        onSubmit={handleSubmit}
                        onCancel={handleBackToList}
                        isLoading={isSaving}
                    />
                ) : (
                    <PageState
                        isLoading={isLoading}
                        isError={!!error}
                        isEmpty={items.length === 0}
                        emptyTitle={t('recurring.emptyTitle')}
                        emptyDescription={t('recurring.emptyDescription')}
                        emptyAction={
                            <Button onClick={handleAdd}>
                                <Plus className="mr-2 h-4 w-4" />
                                {t('recurring.newTitle')}
                            </Button>
                        }
                        errorAction={
                            <Button variant="outline" onClick={() => refetch()}>
                                {t('common.tryAgain')}
                            </Button>
                        }
                    >
                        <RecurringTransactionList
                            items={items}
                            userNames={userNames}
                            onEdit={(item) => {
                                setEditing(item)
                                setShowForm(true)
                            }}
                            onPause={(id) =>
                                toggleMutation.mutate({ id, action: 'pause' })
                            }
                            onResume={(id) =>
                                toggleMutation.mutate({ id, action: 'resume' })
                            }
                            onDelete={(id) => deleteMutation.mutate(id)}
                            deletingId={deletingId}
                            togglingId={togglingId}
                        />

                        {pagingInfo && (
                            <Pagination
                                pageNumber={pagingInfo.pageNumber}
                                pageSize={pagingInfo.pageSize}
                                totalCount={pagingInfo.totalCount}
                                itemCount={items.length}
                                itemLabel={t('recurring.itemLabel')}
                                onPageChange={handlePageChange}
                            />
                        )}
                    </PageState>
                )}
            </div>
        </div>
    )
}
