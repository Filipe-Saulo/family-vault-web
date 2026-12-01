import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { useAuth } from '../../contexts/AuthContext'
import { extractApiErrorMessage } from '../../lib/api-error'
import {
    type SetUserPasswordFormData,
    setUserPasswordSchema,
} from '../../schemas/password-schema'
import { passwordService } from '../../services/password/password-service'
import type { IUser } from '../../types/users'
import { FormActions } from '../ui/common/FormActions'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '../ui/dialog'
import { Form } from '../ui/form'
import { PasswordField } from './PasswordField'

const emptyValues: SetUserPasswordFormData = {
    password: '',
    passwordConfirm: '',
}

interface SetUserPasswordDialogProps {
    user: IUser | null
    onClose: () => void
}

export function SetUserPasswordDialog({
    user,
    onClose,
}: SetUserPasswordDialogProps) {
    const { t } = useTranslation()
    const { userId, logout } = useAuth()

    const form = useForm<SetUserPasswordFormData>({
        resolver: zodResolver(setUserPasswordSchema),
        defaultValues: emptyValues,
        mode: 'onChange',
    })

    const close = () => {
        form.reset(emptyValues)
        onClose()
    }

    const mutation = useMutation({
        mutationFn: (data: SetUserPasswordFormData) =>
            passwordService.setUserPassword(user!.userId, data),
        onSuccess: async (response) => {
            const ownPassword = user?.userId === userId
            close()
            if (ownPassword) {
                // a API revogou as sessões deste usuário, inclusive a do painel
                await logout(false)
                toast.success(t('password.changedSignIn'))
                return
            }
            toast.success(response?.message ?? t('password.setSuccess'))
        },
        onError: (error) => {
            toast.error(extractApiErrorMessage(error))
        },
    })

    const name = user
        ? user.fullName || `${user.firstName} ${user.lastName}`
        : ''

    return (
        <Dialog
            open={!!user}
            onOpenChange={(next) => {
                if (!next && !mutation.isPending) close()
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('password.set')}</DialogTitle>
                    <DialogDescription>
                        {t('password.setDescription', { name })}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit((data) =>
                            mutation.mutate(data),
                        )}
                        className="space-y-4"
                    >
                        <PasswordField
                            control={form.control}
                            name="password"
                            label={t('password.new')}
                            autoComplete="new-password"
                        />
                        <PasswordField
                            control={form.control}
                            name="passwordConfirm"
                            label={t('password.confirmNew')}
                            autoComplete="new-password"
                        />

                        <FormActions
                            onCancel={close}
                            onSubmitLabel={t('password.set')}
                            isSubmitting={mutation.isPending}
                        />
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
