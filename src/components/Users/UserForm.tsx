import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { type Resolver, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { queryKeys } from '../../lib/query-keys'
import {
    type CreateUserFormData,
    createUserSchema,
    updateUserSchema,
} from '../../schemas/user-schema'
import { currencyService } from '../../services/currency/currency-service'
import type { ICurrency } from '../../types/currency'
import type { IUser } from '../../types/users'
import { FormActions } from '../ui/common/FormActions'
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

interface UserFormProps {
    initialData?: IUser
    onSubmit: (data: CreateUserFormData) => void
    onCancel: () => void
    isLoading?: boolean
}

const EMPTY_CURRENCIES: ICurrency[] = []

export default function UserForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
}: UserFormProps) {
    const { t } = useTranslation()
    const isEdit = Boolean(initialData)

    // a moeda só se escolhe na edição (o cadastro nasce em BRL)
    const { data: currenciesData, isLoading: currenciesLoading } = useQuery({
        queryKey: queryKeys.currencies.all,
        queryFn: () => currencyService.list(),
        enabled: isEdit,
    })
    const currencies = currenciesData?.data ?? EMPTY_CURRENCIES

    const form = useForm<CreateUserFormData>({
        // updateUserSchema only validates firstName/lastName/age (the fields
        // the edit form renders); the cast keeps a single form type for both modes.
        resolver: (isEdit
            ? zodResolver(updateUserSchema)
            : zodResolver(createUserSchema)) as Resolver<CreateUserFormData>,
        defaultValues: {
            role: 'User',
            phoneNumber: '',
            email: '',
            firstName: '',
            lastName: '',
            age: 18,
            currency: 'BRL',
            password: '',
            passwordConfirm: '',
        },
        // valida ao sair do campo e, depois, a cada tecla; o form abre limpo
        mode: 'onTouched',
    })

    const { reset, trigger, getFieldState } = form

    useEffect(() => {
        if (initialData) {
            reset({
                role: 'User',
                phoneNumber: initialData.phoneNumber ?? '',
                email: initialData.email ?? '',
                firstName: initialData.firstName,
                lastName: initialData.lastName,
                // sem idade (conta do Google): campo vazio, que o schema recusa como obrigatório
                age: initialData.age ?? ('' as unknown as number),
                currency: initialData.currency ?? 'BRL',
                password: '',
                passwordConfirm: '',
            })
        }
    }, [initialData, reset])

    const password = form.watch('password')
    const role = form.watch('role')

    useEffect(() => {
        if (isEdit) return
        // revalida os campos que dependem do papel, mas só os que o usuário
        // já tocou (ou depois de enviar): o form abre sem erro na tela. Um ref
        // de "primeira execução" não basta, o StrictMode roda o efeito duas vezes
        const submitted = form.formState.isSubmitted
        const fields = (['email', 'phoneNumber'] as const).filter(
            (name) => submitted || getFieldState(name).isTouched,
        )
        if (fields.length > 0) void trigger(fields)
    }, [role, isEdit, trigger, getFieldState, form.formState])

    return (
        <div className="max-w-2xl mx-auto">
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {!isEdit && (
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
                                            onValueChange={field.onChange}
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
                        )}

                        {!isEdit && role === 'Administrator' && (
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('users.form.email')}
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

                        {!isEdit && role === 'User' && (
                            <FormField
                                control={form.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('users.form.phone')}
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

                        <FormField
                            control={form.control}
                            name="age"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('users.form.age')}</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="150"
                                            placeholder="18"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="firstName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('users.form.firstName')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t(
                                                'users.form.firstNamePlaceholder',
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="lastName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('users.form.lastName')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t(
                                                'users.form.lastNamePlaceholder',
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {isEdit && (
                            <FormField
                                control={form.control}
                                name="currency"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {t('users.form.currency')}
                                        </FormLabel>
                                        <Select
                                            value={field.value ?? 'BRL'}
                                            onValueChange={field.onChange}
                                            disabled={currenciesLoading}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {currencies.map((c) => (
                                                    <SelectItem
                                                        key={c.code}
                                                        value={c.code}
                                                    >
                                                        {c.code}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground">
                                            {t('users.form.currencyHint')}
                                        </p>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        {!isEdit && (
                            <>
                                <FormField
                                    control={form.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t('users.form.password')}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder={t(
                                                        'users.form.passwordPlaceholder',
                                                    )}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                            {password && (
                                                <div className="mt-2 text-xs text-muted-foreground">
                                                    <p className="font-medium mb-1">
                                                        {t(
                                                            'users.form.requirements',
                                                        )}
                                                    </p>
                                                    <ul className="space-y-1">
                                                        <li
                                                            className={`flex items-center ${password.length >= 6 ? 'text-green-600' : 'text-red-600'}`}
                                                        >
                                                            <span className="mr-1">
                                                                {password.length >=
                                                                6
                                                                    ? '✓'
                                                                    : '✗'}
                                                            </span>
                                                            {t(
                                                                'users.form.reqLength',
                                                            )}
                                                        </li>
                                                        <li
                                                            className={`flex items-center ${/[A-Z]/.test(password) ? 'text-green-600' : 'text-red-600'}`}
                                                        >
                                                            <span className="mr-1">
                                                                {/[A-Z]/.test(
                                                                    password,
                                                                )
                                                                    ? '✓'
                                                                    : '✗'}
                                                            </span>
                                                            {t(
                                                                'users.form.reqUpper',
                                                            )}
                                                        </li>
                                                        <li
                                                            className={`flex items-center ${/[a-z]/.test(password) ? 'text-green-600' : 'text-red-600'}`}
                                                        >
                                                            <span className="mr-1">
                                                                {/[a-z]/.test(
                                                                    password,
                                                                )
                                                                    ? '✓'
                                                                    : '✗'}
                                                            </span>
                                                            {t(
                                                                'users.form.reqLower',
                                                            )}
                                                        </li>
                                                        <li
                                                            className={`flex items-center ${/\d/.test(password) ? 'text-green-600' : 'text-red-600'}`}
                                                        >
                                                            <span className="mr-1">
                                                                {/\d/.test(
                                                                    password,
                                                                )
                                                                    ? '✓'
                                                                    : '✗'}
                                                            </span>
                                                            {t(
                                                                'users.form.reqNumber',
                                                            )}
                                                        </li>
                                                    </ul>
                                                </div>
                                            )}
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="passwordConfirm"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                {t(
                                                    'users.form.passwordConfirm',
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder={t(
                                                        'users.form.passwordConfirmPlaceholder',
                                                    )}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </>
                        )}
                    </div>

                    <FormActions
                        onCancel={onCancel}
                        onSubmitLabel={
                            isEdit
                                ? t('users.form.saveChanges')
                                : t('users.newTitle')
                        }
                        isSubmitting={isLoading}
                        submitDisabled={!form.formState.isValid}
                    />
                </form>
            </Form>
        </div>
    )
}
