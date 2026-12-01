import { useTranslation } from 'react-i18next'

interface PaginationProps {
    pageNumber: number
    pageSize: number
    totalCount: number
    /** itens exibidos na página atual */
    itemCount: number
    /** nome do recurso no plural, ex.: "transações" */
    itemLabel: string
    onPageChange: (pageNumber: number) => void
}

export function Pagination({
    pageNumber,
    pageSize,
    totalCount,
    itemCount,
    itemLabel,
    onPageChange,
}: PaginationProps) {
    const { t } = useTranslation()

    if (totalCount <= 0) return null

    const totalPages = Math.ceil(totalCount / pageSize)

    return (
        <nav
            aria-label={t('common.paginationOf', { item: itemLabel })}
            className="mt-6 flex items-center justify-between border-t pt-6"
        >
            <div className="text-sm text-muted-foreground">
                {t('common.showing', {
                    shown: itemCount,
                    total: totalCount,
                    item: itemLabel,
                })}
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent"
                    aria-label={t('common.previousPage')}
                    onClick={() => onPageChange(pageNumber - 1)}
                    disabled={pageNumber <= 1}
                >
                    {t('common.previous')}
                </button>

                <span className="text-sm text-muted-foreground">
                    {t('common.pageOf', {
                        page: pageNumber,
                        total: totalPages,
                    })}
                </span>

                <button
                    type="button"
                    className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent"
                    aria-label={t('common.nextPage')}
                    onClick={() => onPageChange(pageNumber + 1)}
                    disabled={pageNumber >= totalPages}
                >
                    {t('common.next')}
                </button>
            </div>
        </nav>
    )
}
