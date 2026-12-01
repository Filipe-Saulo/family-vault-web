import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { useAuth } from '../../contexts/AuthContext'
import { extractApiErrorMessage } from '../../lib/api-error'
import {
    type ChangePasswordFormData,
    changePasswordSchema,
} from '../../schemas/password-schema'
import { passwordService } from '../../services/password/password-service'
import { FormActions } from '../ui/common/FormActions'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../ui/dialog'
import { Form } from '../ui/form'
import { PasswordField } from './PasswordField'

const emptyValues: ChangePasswordFormData = {
    currentPassword: '',
    password: '',
    passwordConfirm: '',
}

export function ChangePasswordDialog() {
    const { t } = useTranslation()
    const { logout } = useAuth()
    const [open, setOpen] = useState(false)

    const form = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: emptyValues,
        mode: 'onChange',
    })

    const mutation = useMutation({
        mutationFn: passwordService.changePassword,
        onSuccess: async () => {
            setOpen(false)
            form.reset(emptyValues)
            // a API revogou as sessões: encerra a do painel
            await logout(false)
            toast.success(t('password.changedSignIn'))
        },
        onError: (error) => {
            toast.error(extractApiErrorMessage(error))
        },
    })

    const handleOpenChange = (next: boolean) => {
        if (mutation.isPending) return
        setOpen(next)
        if (!next) form.reset(emptyValues)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <button className="text-sm hover:underline text-left">
                    {t('password.changeMine')}
                </button>
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('password.changeMine')}</DialogTitle>
                    <DialogDescription>
                        {t('password.changeDescription')}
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
                            name="currentPassword"
                            label={t('password.current')}
                            autoComplete="current-password"
                        />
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
                            onCancel={() => handleOpenChange(false)}
                            onSubmitLabel={t('password.change')}
                            isSubmitting={mutation.isPending}
                        />
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
