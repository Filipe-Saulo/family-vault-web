import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { type Resolver, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { formatCurrency, parseCurrencyInput } from '../../lib/currency'
import { monthsAgoLocalISO, todayLocalISO } from '../../lib/date'
import { withCurrentCategory } from '../../lib/transaction-categories'
import { isCategoryCompatibleWithTransactionType } from '../../lib/transaction-compatibility'
import {
    buildRecurringTransactionSchema,
    MAX_BUSINESS_DAY,
    MAX_FIXED_DAY,
    type RecurringTransactionFormData,
} from '../../schemas/transaction-schema'
import { categoriesService } from '../../services/category/category-service'
import { transactionTypesService } from '../../services/transaction-type/transaction-type-service'
import { usersService } from '../../services/users/users-service'
import type { ICategory } from '../../types/category'
import type { IRecurringTransaction } from '../../types/transaction'
import type { ITransactionType } from '../../types/transaction-type'
import type { IUser } from '../../types/users'
import { FormActions } from '../ui/common/FormActions'
import {
    Form,
    FormControl,
    FormDescription,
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

interface RecurringTransactionFormProps {
    initialData?: IRecurringTransaction
    onSubmit: (data: RecurringTransactionFormData) => void
    onCancel: () => void
    isLoading?: boolean
}

const EMPTY_CATEGORIES: ICategory[] = []
const EMPTY_TRANSACTION_TYPES: ITransactionType[] = []
const EMPTY_USERS: IUser[] = []

export default function RecurringTransactionForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
}: RecurringTransactionFormProps) {
    const { t: tr } = useTranslation()
    const isEdit = Boolean(initialData)
    // A API aceita início até 12 meses atrás (gera os meses desde ele); numa edição, o início antigo continua válido
    const minStartDate = useMemo(() => {
        const limit = monthsAgoLocalISO(12)
        const current = initialData?.startDate.split('T')[0]
        return current && current < limit ? current : limit
    }, [initialData?.startDate])

    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ['categories', 'lookup'],
        queryFn: () => categoriesService.lookup(),
    })

    const { data: typesData, isLoading: typesLoading } = useQuery({
        queryKey: ['transaction-types', { isActive: true }],
        queryFn: () => transactionTypesService.list({ isActive: true }),
    })

    // o Administrator informa o dono ao criar; a edição mantém o dono
    const { data: usersData, isLoading: usersLoading } = useQuery({
        queryKey: ['users', 'lookup'],
        queryFn: () => usersService.list({ pageSize: 100 }),
        enabled: !isEdit,
    })
    const users = usersData?.data?.items ?? EMPTY_USERS

    const lookupCategories = categoriesData?.data ?? EMPTY_CATEGORIES
    const categories = useMemo(
        () => withCurrentCategory(lookupCategories, initialData?.category),
        [lookupCategories, initialData?.category],
    )
    const transactionTypes = typesData?.data ?? EMPTY_TRANSACTION_TYPES

    const resolver = useMemo(
        () =>
            zodResolver(
                buildRecurringTransactionSchema(categories, transactionTypes, {
                    requireUser: !isEdit,
                }),
            ) as Resolver<RecurringTransactionFormData>,
        [categories, transactionTypes, isEdit],
    )

    const form = useForm<RecurringTransactionFormData>({
        resolver,
        defaultValues: {
            description: '',
            amount: 0,
            categoryId: 0,
            transactionTypeId: 0,
            userId: '',
            dayRule: 'FixedDay',
            dayValue: 1,
            startDate: todayLocalISO(),
            endDate: '',
        },
        mode: 'onChange',
    })

    const { reset } = form

    useEffect(() => {
        if (initialData) {
            reset({
                description: initialData.description,
                amount: initialData.amount,
                categoryId: initialData.category.categoryId,
                transactionTypeId:
                    initialData.transactionType.transactionTypeId,
                dayRule: initialData.dayRule,
                dayValue: initialData.dayValue,
                startDate: initialData.startDate.split('T')[0],
                endDate: initialData.endDate?.split('T')[0] ?? '',
            })
        }
    }, [initialData, reset])

    // o valor mostra a moeda do dono (a API usa a dele); na edição, a da
    // própria recorrência
    const selectedUserId = form.watch('userId')
    const currency = isEdit
        ? initialData?.currency
        : users.find((u) => u.userId === selectedUserId)?.currency

    const selectedTransactionTypeId = form.watch('transactionTypeId')
    const selectedCategoryId = form.watch('categoryId')
    const dayRule = form.watch('dayRule')

    const selectedTransactionType = transactionTypes.find(
        (t) => t.transactionTypeId === selectedTransactionTypeId,
    )

    const visibleCategories = useMemo(() => {
        if (!selectedTransactionType) return categories

        const compatible = categories.filter((c) =>
            isCategoryCompatibleWithTransactionType(c, selectedTransactionType),
        )
        const current = categories.find(
            (c) => c.categoryId === selectedCategoryId,
        )
        if (
            current &&
            !compatible.some((c) => c.categoryId === current.categoryId)
        ) {
            return [...compatible, current]
        }
        return compatible
    }, [categories, selectedTransactionType, selectedCategoryId])

    const handleFormSubmit = (data: RecurringTransactionFormData) => {
        onSubmit(data)
    }

    const isBusinessDay = dayRule === 'BusinessDay'

    return (
        <div className="max-w-2xl mx-auto">
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(handleFormSubmit)}
                    className="space-y-6"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Usuário (só na criação) */}
                        {!isEdit && (
                            <FormField
                                control={form.control}
                                name="userId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            {tr('transactions.form.user')}
                                        </FormLabel>
                                        <Select
                                            value={field.value ?? ''}
                                            onValueChange={field.onChange}
                                            disabled={usersLoading}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={tr(
                                                            'transactions.form.userPlaceholder',
                                                        )}
                                                    />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {users.map((user) => (
                                                    <SelectItem
                                                        key={user.userId}
                                                        value={user.userId}
                                                    >
                                                        {user.fullName}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        {/* Tipo */}
                        <FormField
                            control={form.control}
                            name="transactionTypeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('transactions.form.type')}
                                    </FormLabel>
                                    <Select
                                        value={
                                            field.value
                                                ? String(field.value)
                                                : ''
                                        }
                                        onValueChange={(value) => {
                                            const newTypeId = Number(value)
                                            field.onChange(newTypeId)

                                            const newType =
                                                transactionTypes.find(
                                                    (t) =>
                                                        t.transactionTypeId ===
                                                        newTypeId,
                                                )
                                            const currentCategory =
                                                categories.find(
                                                    (c) =>
                                                        c.categoryId ===
                                                        form.getValues(
                                                            'categoryId',
                                                        ),
                                                )
                                            if (
                                                newType &&
                                                currentCategory &&
                                                !isCategoryCompatibleWithTransactionType(
                                                    currentCategory,
                                                    newType,
                                                )
                                            ) {
                                                form.setValue('categoryId', 0, {
                                                    shouldValidate: true,
                                                    shouldDirty: true,
                                                })
                                            }
                                        }}
                                        disabled={typesLoading}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue
                                                    placeholder={tr(
                                                        'transactions.form.typePlaceholder',
                                                    )}
                                                />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {transactionTypes.map((type) => (
                                                <SelectItem
                                                    key={type.transactionTypeId}
                                                    value={String(
                                                        type.transactionTypeId,
                                                    )}
                                                >
                                                    {tr(`kind.${type.code}`, {
                                                        defaultValue: type.name,
                                                    })}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Descrição */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <FormLabel>
                                        {tr('transactions.form.description')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={tr(
                                                'transactions.form.descriptionPlaceholder',
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Valor */}
                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('transactions.form.amount')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            inputMode="numeric"
                                            placeholder={formatCurrency(
                                                0,
                                                currency,
                                            )}
                                            name={field.name}
                                            ref={field.ref}
                                            onBlur={field.onBlur}
                                            value={
                                                field.value
                                                    ? formatCurrency(
                                                          Number(field.value),
                                                          currency,
                                                      )
                                                    : ''
                                            }
                                            onChange={(e) =>
                                                field.onChange(
                                                    parseCurrencyInput(
                                                        e.target.value,
                                                        currency,
                                                    ),
                                                )
                                            }
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Categoria */}
                        <FormField
                            control={form.control}
                            name="categoryId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('transactions.form.category')}
                                    </FormLabel>
                                    <Select
                                        value={
                                            field.value
                                                ? String(field.value)
                                                : ''
                                        }
                                        onValueChange={(value) =>
                                            field.onChange(Number(value))
                                        }
                                        disabled={categoriesLoading}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue
                                                    placeholder={tr(
                                                        'transactions.form.categoryPlaceholder',
                                                    )}
                                                />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {visibleCategories.map(
                                                (category) => (
                                                    <SelectItem
                                                        key={
                                                            category.categoryId
                                                        }
                                                        value={String(
                                                            category.categoryId,
                                                        )}
                                                    >
                                                        {category.description}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Regra do dia */}
                        <FormField
                            control={form.control}
                            name="dayRule"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('recurring.form.dayRule')}
                                    </FormLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={(value) => {
                                            field.onChange(value)
                                            // o limite muda (31 x 20)
                                            void form.trigger('dayValue')
                                        }}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="FixedDay">
                                                {tr(
                                                    'recurring.form.dayRuleFixed',
                                                )}
                                            </SelectItem>
                                            <SelectItem value="BusinessDay">
                                                {tr(
                                                    'recurring.form.dayRuleBusiness',
                                                )}
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dayValue"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {isBusinessDay
                                            ? tr(
                                                  'recurring.form.dayValueBusiness',
                                              )
                                            : tr(
                                                  'recurring.form.dayValueFixed',
                                              )}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={
                                                isBusinessDay
                                                    ? MAX_BUSINESS_DAY
                                                    : MAX_FIXED_DAY
                                            }
                                            {...field}
                                            value={field.value ?? ''}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        {isBusinessDay
                                            ? tr(
                                                  'recurring.form.dayHintBusiness',
                                              )
                                            : tr('recurring.form.dayHintFixed')}
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Início e fim */}
                        <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('recurring.form.startDate')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            type="date"
                                            min={minStartDate}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {tr('recurring.form.endDate')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            type="date"
                                            {...field}
                                            value={field.value ?? ''}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormActions
                        onCancel={onCancel}
                        onSubmitLabel={
                            isEdit
                                ? tr('recurring.form.saveChanges')
                                : tr('recurring.form.saveNew')
                        }
                        isSubmitting={isLoading}
                        submitDisabled={!form.formState.isValid}
                    />
                </form>
            </Form>
        </div>
    )
}
