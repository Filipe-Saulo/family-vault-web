import { KeyRound, Loader2, Pencil, Trash2, UserCog } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { hasRole } from '../../lib/permissions'
import type { IUser } from '../../types/users'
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

interface UserListProps {
    users: IUser[]
    onEditUser: (user: IUser) => void
    onDeleteUser: (userId: string) => void
    onSetPassword: (user: IUser) => void
    onChangeRole: (user: IUser) => void
    /** id da linha em exclusão; só ela mostra o spinner */
    deletingId?: string
    currentUserId: string | null
    roles: string[]
}

export default function UserList({
    users,
    onEditUser,
    onDeleteUser,
    onSetPassword,
    onChangeRole,
    deletingId,
    currentUserId,
    roles,
}: UserListProps) {
    const { t } = useTranslation()

    const canModify = (user: IUser) =>
        hasRole(roles, 'Administrator') || user.userId === currentUserId

    // o admin do seed só tem e-mail: telefone pode vir null da API
    const formatPhone = (phone: string | null) => {
        if (!phone) return '-'
        const cleaned = phone.replace(/\D/g, '')
        if (cleaned.length === 11) {
            return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
        }
        if (cleaned.length === 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
        }
        return phone
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('users.name')}</TableHead>
                        <TableHead>{t('users.phone')}</TableHead>
                        <TableHead>{t('users.email')}</TableHead>
                        <TableHead>{t('users.age')}</TableHead>
                        <TableHead>{t('users.role')}</TableHead>
                        <TableHead>{t('users.currency')}</TableHead>
                        <TableHead className="text-right">
                            {t('common.actions')}
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.userId}>
                            <TableCell className="font-medium">
                                {user.fullName ||
                                    `${user.firstName} ${user.lastName}`}
                            </TableCell>

                            <TableCell>
                                {formatPhone(user.phoneNumber)}
                            </TableCell>

                            <TableCell>{user.email || '-'}</TableCell>

                            <TableCell>
                                {user.age == null
                                    ? '-'
                                    : t('users.years', { age: user.age })}
                            </TableCell>

                            <TableCell>
                                {user.role ? t(`roles.${user.role}`) : '-'}
                            </TableCell>

                            <TableCell>{user.currency ?? 'BRL'}</TableCell>

                            <TableCell className="text-right">
                                {canModify(user) && (
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onEditUser(user)}
                                        >
                                            <Pencil className="mr-2 h-4 w-4" />
                                            {t('common.edit')}
                                        </Button>

                                        {hasRole(roles, 'Administrator') &&
                                            user.userId !== currentUserId && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        onChangeRole(user)
                                                    }
                                                >
                                                    <UserCog className="mr-2 h-4 w-4" />
                                                    {t('users.changeRole')}
                                                </Button>
                                            )}

                                        {hasRole(roles, 'Administrator') && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    onSetPassword(user)
                                                }
                                            >
                                                <KeyRound className="mr-2 h-4 w-4" />
                                                {t('password.set')}
                                            </Button>
                                        )}

                                        <ConfirmDialog
                                            title={t('users.deleteTitle')}
                                            description={t(
                                                'common.irreversible',
                                            )}
                                            confirmLabel={t('common.delete')}
                                            onConfirm={() =>
                                                onDeleteUser(user.userId)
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
                                                    user.userId ? (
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
