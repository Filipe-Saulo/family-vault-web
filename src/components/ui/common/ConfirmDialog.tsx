import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '../alert-dialog'

interface ConfirmDialogProps {
    trigger: ReactNode

    title: string
    description?: string

    confirmLabel?: string
    cancelLabel?: string

    onConfirm: () => void
}

export function ConfirmDialog({
    trigger,
    title,
    description,
    confirmLabel,
    cancelLabel,
    onConfirm,
}: ConfirmDialogProps) {
    const { t } = useTranslation()

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>

            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>

                    {description && (
                        <AlertDialogDescription>
                            {description}
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel>
                        {cancelLabel ?? t('common.cancel')}
                    </AlertDialogCancel>

                    <AlertDialogAction onClick={onConfirm}>
                        {confirmLabel ?? t('common.confirm')}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
