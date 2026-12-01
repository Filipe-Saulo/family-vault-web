import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from './EmptyState'

interface PageStateProps {
    isLoading: boolean
    isError?: boolean
    isEmpty?: boolean

    emptyTitle?: string
    emptyDescription?: string
    emptyAction?: ReactNode

    errorAction?: ReactNode

    children: ReactNode
}

export function PageState({
    isLoading,
    isError = false,
    isEmpty = false,
    emptyTitle,
    emptyDescription,
    emptyAction,
    errorAction,
    children,
}: PageStateProps) {
    const { t } = useTranslation()

    if (isLoading) {
        return (
            <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (isError) {
        return (
            <EmptyState
                title={t('common.loadError')}
                description={t('common.tryAgainHint')}
                action={errorAction}
            />
        )
    }

    if (isEmpty) {
        return (
            <EmptyState
                title={emptyTitle ?? t('common.noRecords')}
                description={emptyDescription}
                action={emptyAction}
            />
        )
    }

    return <>{children}</>
}
