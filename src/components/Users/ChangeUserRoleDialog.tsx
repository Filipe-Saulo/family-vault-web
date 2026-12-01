import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { extractApiErrorMessage } from '../../lib/api-error'
import { queryKeys } from '../../lib/query-keys'
import {
    type ChangeUserRoleFormData,
    createChangeUserRoleSchema,
} from '../../schemas/user-schema'
import { usersService } from '../../services/users/users-service'
import type { IUser } from '../../types/users'
import { FormActions } from '../ui/common/FormActions'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '../ui/dialog'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '../ui/form'
import { Input } from '../ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select'

const noUser = { email: null, phoneNumber: null }

interface ChangeUserRoleDialogProps {
    user: IUser | null
    onClose: () => void
}

export function ChangeUserRoleDialog({
    user,
    onClose,
}: ChangeUserRoleDialogProps) {
    const { t } = useTranslation()
    const queryClient = useQueryClient()

    const form = useForm<ChangeUserRoleFormData>({
        resolver: zodResolver(createChangeUserRoleSchema(user ?? noUser)),
        defaultValues: { role: 'User', email: '', phoneNumber: '' },
        mode: 'onChange',
    })

    const { reset, trigger } = form
    const role = form.watch('role')
    const needsEmail = role === 'Administrator' && !user?.email
    const needsPhone = role === 'User' && !user?.phoneNumber

    useEffect(() => {
        if (user) {
            reset({
                role: user.role ?? 'User',
                email: '',
                phoneNumber: '',
            })
        }
    }, [user, reset])

    useEffect(() => {
        if (user) void trigger()
    }, [role, user, trigger])

    const mutation = useMutation({
        mutationFn: (data: ChangeUserRoleFormData) =>
            usersService.changeRole(user!.userId, {
                role: data.role,
                ...(needsEmail ? { email: data.email } : {}),
                ...(needsPhone ? { phoneNumber: data.phoneNumber } : {}),
            }),
        onSuccess: async (response) => {
            onClose()
            toast.success(response?.message ?? t('users.roleChanged'))
            await queryClient.invalidateQueries({
                queryKey: queryKeys.users.all,
            })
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
                if (!next && !mutation.isPending) onClose()
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('users.changeRole')}</DialogTitle>
                    <DialogDescription>
                        {t('users.changeRoleDescription', { name })}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit((data) =>
                            mutation.mutate(data),
                        )}
                        className="space-y-4"
                    >
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('users.form.role')}
                                    </FormLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={(next) => {
                                            field.onChange(next)
                                            // campo escondido não pode travar o envio
                                            form.setValue('email', '')
                                            form.setValue('phoneNumber', '')
                                        }}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue
                                                    placeholder={t(
                                                        'users.form.rolePlaceholder',
                                                    )}
                                                />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="Administrator">
                                                {t('roles.Administrator')}
                                            </SelectItem>
                                            <SelectItem value="User">
                                                {t('roles.User')}
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {needsEmail && (
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('users.loginEmail')}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder={t(
                                                    'users.form.emailPlaceholder',
                                                )}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        {needsPhone && (
                            <FormField
                                control={form.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('users.loginPhone')}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                type="tel"
                                                placeholder="(11) 99999-9999"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <FormActions
                            onCancel={onClose}
                            onSubmitLabel={t('users.changeRole')}
                            isSubmitting={mutation.isPending}
                            submitDisabled={
                                role === user?.role || !form.formState.isValid
                            }
                        />
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
