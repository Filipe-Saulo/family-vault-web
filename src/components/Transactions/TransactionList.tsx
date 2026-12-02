import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { formatCurrency } from '../../lib/currency'
import { formatDateOnly, formatDateTime } from '../../lib/date'
import { hasPermission, hasRole } from '../../lib/permissions'
import { TRANSACTION_CODE } from '../../lib/transaction-code'
import type { ITransaction } from '../../types/transaction'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { ConfirmDialog } from '../ui/common/ConfirmDialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../ui/table'

interface TransactionListProps {
    transactions: ITransaction[]
    onEditTransaction: (transaction: ITransaction) => void
    onDeleteTransaction: (transactionId: number) => void
    /** id da linha em exclusão; só ela mostra o spinner */
    deletingId?: number
    currentUserId: string | null
    roles: string[]
    permissions: string[]
}

export default function TransactionList({
    transactions,
    onEditTransaction,
    onDeleteTransaction,
    deletingId,
    currentUserId,
    roles,
    permissions,
}: TransactionListProps) {
    const { t } = useTranslation()

    const isIncome = (transaction: ITransaction) =>
        transaction.transactionType.code === TRANSACTION_CODE.Income

    const canModify = (transaction: ITransaction) =>
        hasRole(roles, 'Administrator') ||
        hasPermission(permissions, 'ManageTransactions') ||
        transaction.userId === currentUserId

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('transactions.date')}</TableHead>
                        <TableHead>
                            {t('transactions.descriptionLabel')}
                        </TableHead>
                        <TableHead>{t('transactions.category')}</TableHead>
                        <TableHead>{t('transactions.type')}</TableHead>
                        <TableHead>{t('transactions.amount')}</TableHead>
                        <TableHead>{t('transactions.currency')}</TableHead>
                        <TableHead>{t('transactions.createdAt')}</TableHead>
                        <TableHead className="text-right">
                            {t('common.actions')}
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {transactions.map((transaction) => (
                        <TableRow key={transaction.transactionId}>
                            <TableCell className="font-medium">
                                {formatDateOnly(transaction.transactionDate)}
                            </TableCell>

                            <TableCell>
                                <div>{transaction.description}</div>
                                {transaction.recurringTransactionId != null && (
                                    <Badge variant="outline" className="mt-1">
                                        {t('recurring.badge')}
                                    </Badge>
                                )}
                            </TableCell>

                            <TableCell>
                                <div>{transaction.category.description}</div>
                                <div className="text-xs text-muted-foreground">
                                    {t(
                                        `kind.${transaction.category.purpose.code}`,
                                        {
                                            defaultValue:
                                                transaction.category.purpose
                                                    .name,
                                        },
                                    )}
                                </div>
                            </TableCell>

                            <TableCell>
                                <Badge
                                    variant={
                                        isIncome(transaction)
                                            ? 'secondary'
                                            : 'destructive'
                                    }
                                >
                                    {isIncome(transaction)
                                        ? t('transactions.income')
                                        : t('transactions.expense')}
                                </Badge>
                            </TableCell>

                            <TableCell
                                className={
                                    isIncome(transaction)
                                        ? 'text-green-600 font-medium'
                                        : 'text-red-600 font-medium'
                                }
                            >
                                <div>
                                    {formatCurrency(
                                        transaction.amount,
                                        transaction.currency,
                                    )}
                                </div>
                                {transaction.originalAmount != null &&
                                    transaction.originalCurrency && (
                                        <div className="text-xs font-normal text-muted-foreground">
                                            {t('transactions.original', {
                                                value: formatCurrency(
                                                    transaction.originalAmount,
                                                    transaction.originalCurrency,
                                                ),
                                            })}
                                        </div>
                                    )}
                            </TableCell>

                            <TableCell>
                                {transaction.currency ?? 'BRL'}
                            </TableCell>

                            <TableCell className="text-muted-foreground">
                                {formatDateTime(transaction.createdAt)}
                            </TableCell>

                            <TableCell className="text-right">
                                {canModify(transaction) && (
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onEditTransaction(transaction)
                                            }
                                        >
                                            <Pencil className="mr-2 h-4 w-4" />
                                            {t('common.edit')}
                                        </Button>

                                        <ConfirmDialog
                                            title={t(
                                                'transactions.deleteTitle',
                                            )}
                                            description={t(
                                                'common.irreversible',
                                            )}
                                            confirmLabel={t('common.delete')}
                                            onConfirm={() =>
                                                onDeleteTransaction(
                                                    transaction.transactionId,
                                                )
                                            }
                                            trigger={
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    disabled={
                                                        deletingId !== undefined
                                                    }
                                                >
                                                    {deletingId ===
                                                    transaction.transactionId ? (
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                    )}
                                                    {t('common.delete')}
                                                </Button>
                                            }
                                        />
                                    </div>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
