import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { formatDateTime } from '../../lib/date'
import { hasPermission, hasRole } from '../../lib/permissions'
import type { ICategory } from '../../types/category'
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

interface CategoryListProps {
    categories: ICategory[]
    onEditCategory: (category: ICategory) => void
    onDeleteCategory: (categoryId: number) => void
    /** id da linha em exclusão; só ela mostra o spinner */
    deletingId?: number
    roles: string[]
    permissions: string[]
}

export function CategoryList({
    categories,
    onEditCategory,
    onDeleteCategory,
    deletingId,
    roles,
    permissions,
}: CategoryListProps) {
    const { t } = useTranslation()
    const canModify =
        hasRole(roles, 'Administrator') ||
        hasPermission(permissions, 'ManageCategories')

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>
                            {t('categories.descriptionLabel')}
                        </TableHead>
                        <TableHead>{t('categories.purpose')}</TableHead>
                        <TableHead>{t('categories.createdAt')}</TableHead>
                        <TableHead className="text-right">
                            {t('common.actions')}
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {categories.map((category) => (
                        <TableRow key={category.categoryId}>
                            <TableCell className="font-medium">
                                #{category.categoryId}
                            </TableCell>

                            <TableCell>
                                {category.description}
                                {category.isGlobal && (
                                    <Badge variant="outline" className="ml-2">
                                        {t('categories.global')}
                                    </Badge>
                                )}
                            </TableCell>

                            <TableCell>
                                <Badge variant="secondary">
                                    {t(`kind.${category.purpose.code}`, {
                                        defaultValue: category.purpose.name,
                                    })}
                                </Badge>
                            </TableCell>

                            <TableCell>
                                {formatDateTime(category.createdAt)}
                            </TableCell>

                            <TableCell className="text-right">
                                {canModify && (
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onEditCategory(category)
                                            }
                                        >
                                            <Pencil className="mr-2 h-4 w-4" />
                                            {t('common.edit')}
                                        </Button>

                                        <ConfirmDialog
                                            title={t('categories.deleteTitle')}
                                            description={t(
                                                'common.irreversible',
                                            )}
                                            confirmLabel={t('common.delete')}
                                            onConfirm={() =>
                                                onDeleteCategory(
                                                    category.categoryId,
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
                                                    category.categoryId ? (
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
