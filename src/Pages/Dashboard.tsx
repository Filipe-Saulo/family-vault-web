import { useQuery } from '@tanstack/react-query'
import { Filter } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AppShell } from '../components/AppShell'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { FilterPanel } from '../components/ui/common/FilterPanel'
import { PageHeader } from '../components/ui/common/PageHeader'
import { PageState } from '../components/ui/common/PageState'
import { Input } from '../components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/table'
import { formatCurrency } from '../lib/currency'
import { queryKeys } from '../lib/query-keys'
import { TRANSACTION_CODE } from '../lib/transaction-code'
import { dashboardService } from '../services/dashboard/dashboard-service'
import type { IDashboardSummaryQueryRequest } from '../types/dashboard'

function Dashboard() {
    const { t } = useTranslation()
    const [filters, setFilters] = useState<IDashboardSummaryQueryRequest>({})
    const [startDateInput, setStartDateInput] = useState('')
    const [endDateInput, setEndDateInput] = useState('')
    const [showFilterPanel, setShowFilterPanel] = useState(false)

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: queryKeys.dashboard.summary(filters),
        queryFn: () => dashboardService.getSummary(filters),
    })

    const handleApplyFilters = () => {
        setFilters({
            startDate: startDateInput || undefined,
            endDate: endDateInput || undefined,
        })
    }

    const handleClearFilters = () => {
        setStartDateInput('')
        setEndDateInput('')
        setFilters({})
    }

    const summary = data?.data
    const byCategory = summary?.byCategory || []
    // valores já vêm convertidos na moeda do resumo; "≈" quando aproximado
    const money = (value: number) =>
        `${summary?.approximate ? '≈ ' : ''}${formatCurrency(value, summary?.currency)}`

    return (
        <AppShell>
            <div className="bg-card rounded-lg shadow">
                <PageHeader
                    title={t('nav.dashboard')}
                    description={t('dashboard.description')}
                    actions={
                        <Button
                            variant="outline"
                            onClick={() => setShowFilterPanel(!showFilterPanel)}
                        >
                            <Filter className="mr-2 h-4 w-4" />
                            {t('common.filters')}
                        </Button>
                    }
                />

                {showFilterPanel && (
                    <div className="border-b p-4 bg-muted/30">
                        <FilterPanel
                            title={t('dashboard.filterTitle')}
                            onSearch={handleApplyFilters}
                            onClear={handleClearFilters}
                            onClose={() => setShowFilterPanel(false)}
                            extraFilters={
                                <div className="grid grid-cols-2 gap-3">
                                    <label
                                        htmlFor="dashboard-start-date"
                                        className="sr-only"
                                    >
                                        {t('dashboard.startDate')}
                                    </label>
                                    <Input
                                        id="dashboard-start-date"
                                        type="date"
                                        value={startDateInput}
                                        onChange={(e) =>
                                            setStartDateInput(e.target.value)
                                        }
                                    />
                                    <label
                                        htmlFor="dashboard-end-date"
                                        className="sr-only"
                                    >
                                        {t('dashboard.endDate')}
                                    </label>
                                    <Input
                                        id="dashboard-end-date"
                                        type="date"
                                        value={endDateInput}
                                        onChange={(e) =>
                                            setEndDateInput(e.target.value)
                                        }
                                    />
                                </div>
                            }
                        />
                    </div>
                )}

                <div className="p-6">
                    <PageState
                        isLoading={isLoading}
                        isError={!!error}
                        errorAction={
                            <Button variant="outline" onClick={() => refetch()}>
                                {t('common.tryAgain')}
                            </Button>
                        }
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('dashboard.income')}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-semibold text-green-600">
                                        {money(summary?.totalIncome || 0)}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('dashboard.expense')}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-semibold text-red-600">
                                        {money(summary?.totalExpense || 0)}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {t('dashboard.balance')}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p
                                        className={`text-2xl font-semibold ${
                                            (summary?.balance || 0) >= 0
                                                ? 'text-green-600'
                                                : 'text-red-600'
                                        }`}
                                    >
                                        {money(summary?.balance || 0)}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <PageState
                            isLoading={false}
                            isEmpty={byCategory.length === 0}
                            emptyTitle={t('dashboard.emptyTitle')}
                        >
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>
                                                {t('dashboard.category')}
                                            </TableHead>
                                            <TableHead>
                                                {t('dashboard.type')}
                                            </TableHead>
                                            <TableHead className="text-right">
                                                {t('dashboard.total')}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {byCategory.map((entry) => {
                                            const isIncome =
                                                entry.transactionTypeCode ===
                                                TRANSACTION_CODE.Income
                                            const isExpense =
                                                entry.transactionTypeCode ===
                                                TRANSACTION_CODE.Expense

                                            return (
                                                <TableRow
                                                    key={`${entry.categoryId}-${entry.transactionTypeName}`}
                                                >
                                                    <TableCell>
                                                        {
                                                            entry.categoryDescription
                                                        }
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                isIncome
                                                                    ? 'secondary'
                                                                    : isExpense
                                                                      ? 'destructive'
                                                                      : 'outline'
                                                            }
                                                        >
                                                            {t(
                                                                `kind.${entry.transactionTypeCode}`,
                                                                {
                                                                    defaultValue:
                                                                        entry.transactionTypeName,
                                                                },
                                                            )}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell
                                                        className={`text-right font-medium ${
                                                            isIncome
                                                                ? 'text-green-600'
                                                                : isExpense
                                                                  ? 'text-red-600'
                                                                  : ''
                                                        }`}
                                                    >
                                                        {money(entry.total)}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </PageState>
                    </PageState>
                </div>
            </div>
        </AppShell>
    )
}

export default Dashboard
