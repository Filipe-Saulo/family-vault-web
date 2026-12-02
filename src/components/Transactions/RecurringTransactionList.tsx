import { Loader2, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { formatCurrency } from '../../lib/currency'
import { formatDateOnly } from '../../lib/date'
import { describeDayRule } from '../../lib/recurrence-rule'
import { TRANSACTION_CODE } from '../../lib/transaction-code'
import type {
    IRecurringTransaction,
    RecurringStatus,
} from '../../types/transaction'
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

interface RecurringTransactionListProps {
    items: IRecurringTransaction[]
    /** userId -> nome do dono (a API devolve só o id) */
    userNames: Record<string, string>
    onEdit: (item: IRecurringTransaction) => void
    onPause: (id: number) => void
    onResume: (id: number) => void
    onDelete: (id: number) => void
    /** id da linha em exclusão; só ela mostra o spinner */
    deletingId?: number
    /** id da linha em pausa/retomada */
    togglingId?: number
}

const STATUS_VARIANT: Record<
    RecurringStatus,
    'default' | 'secondary' | 'outline'
> = {
    Active: 'default',
    Paused: 'secondary',
    Ended: 'outline',
}

export default function RecurringTransactionList({
    items,
    userNames,
    onEdit,
    onPause,
    onResume,
    onDelete,
    deletingId,
    togglingId,
}: RecurringTransactionListProps) {
    const { t } = useTranslation()

    const isIncome = (item: IRecurringTransaction) =>
        item.transactionType.code === TRANSACTION_CODE.Income

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('recurring.user')}</TableHead>
                        <TableHead>{t('recurring.descriptionLabel')}</TableHead>
                        <TableHead>{t('recurring.amount')}</TableHead>
                        <TableHead>{t('recurring.rule.label')}</TableHead>
                        <TableHead>{t('recurring.next')}</TableHead>
                        <TableHead>{t('recurring.status')}</TableHead>
                        <TableHead className="text-right">
                            {t('common.actions')}
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {items.map((item) => {
                        const id = item.recurringTransactionId
                        return (
                            <TableRow key={id}>
                                <TableCell>
                                    {userNames[item.userId] ?? '-'}
                                </TableCell>

                                <TableCell className="font-medium">
                                    <div>{item.description}</div>
                                    <div className="text-xs font-normal text-muted-foreground">
                                        {item.category.description}
                                    </div>
                                </TableCell>

                                <TableCell
                                    className={
                                        isIncome(item)
                                            ? 'text-green-600 font-medium'
                                            : 'text-red-600 font-medium'
                                    }
                                >
                                    {formatCurrency(item.amount, item.currency)}
                                </TableCell>

                                <TableCell>
                                    {describeDayRule(
                                        item.dayRule,
                                        item.dayValue,
                                    )}
                                </TableCell>

                                <TableCell>
                                    {item.nextOccurrenceDate
                                        ? formatDateOnly(
                                              item.nextOccurrenceDate,
                                          )
                                        : '-'}
                                </TableCell>

                                <TableCell>
                                    <Badge
                                        variant={STATUS_VARIANT[item.status]}
                                    >
                                        {t(
                                            `recurring.statusValue.${item.status}`,
                                            {
                                                defaultValue: item.status,
                                            },
                                        )}
                                    </Badge>
                                    {item.pausedReason && (
                                        <div className="mt-1 text-xs text-muted-foreground">
                                            {t(
                                                `recurring.pausedReason.${item.pausedReason}`,
                                                {
                                                    defaultValue: t(
                                                        'recurring.pausedReasonOther',
                                                        {
                                                            reason: item.pausedReason,
                                                        },
                                                    ),
                                                },
                                            )}
                                        </div>
                                    )}
                                </TableCell>

                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        {item.status === 'Active' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    togglingId !== undefined
                                                }
                                                onClick={() => onPause(id)}
                                            >
                                                {togglingId === id ? (
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Pause className="mr-2 h-4 w-4" />
                                                )}
                                                {t('recurring.pause')}
                                            </Button>
                                        )}
                                        {item.status === 'Paused' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    togglingId !== undefined
                                                }
                                                onClick={() => onResume(id)}
                                            >
                                                {togglingId === id ? (
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Play className="mr-2 h-4 w-4" />
                                                )}
                                                {t('recurring.resume')}
                                            </Button>
                                        )}

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onEdit(item)}
                                        >
                                            <Pencil className="mr-2 h-4 w-4" />
                                            {t('common.edit')}
                                        </Button>

                                        <ConfirmDialog
                                            title={t('recurring.deleteTitle')}
                                            description={t(
                                                'recurring.deleteWarning',
                                            )}
                                            confirmLabel={t('common.delete')}
                                            onConfirm={() => onDelete(id)}
                                            trigger={
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    disabled={
                                                        deletingId !== undefined
                                                    }
                                                >
                                                    {deletingId === id ? (
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                    )}
                                                    {t('common.delete')}
                                                </Button>
                                            }
                                        />
                                    </div>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
