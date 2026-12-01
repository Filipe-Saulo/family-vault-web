import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { type Resolver, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import {
    type CreateCategoryFormData,
    createCategorySchema,
} from '../../schemas/category-schema'
import { categoryPurposesService } from '../../services/category-purpose/category-purpose-service'
import type { ICategory } from '../../types/category'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { FormActions } from '../ui/common/FormActions'
import { InfoRow } from '../ui/common/InfoRow'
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

interface CategoryFormProps {
    initialData?: ICategory
    onSubmit: (data: CreateCategoryFormData) => void
    onCancel: () => void
    isLoading?: boolean
}

export default function CategoryForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
}: CategoryFormProps) {
    const { t } = useTranslation()
    const isEdit = Boolean(initialData)

    const form = useForm<CreateCategoryFormData>({
        // cast works around a zod v4 / @hookform/resolvers v5 generic
        // inference mismatch on z.coerce fields
        resolver: zodResolver(
            createCategorySchema,
        ) as Resolver<CreateCategoryFormData>,
        mode: 'onChange',
        defaultValues: {
            description: '',
            categoryPurposeId: 0,
        },
    })

    const { reset } = form

    useEffect(() => {
        if (initialData) {
            reset({
                description: initialData.description,
                categoryPurposeId: initialData.purpose.categoryPurposeId,
            })
        }
    }, [initialData, reset])

    const { data: purposesData, isLoading: purposesLoading } = useQuery({
        queryKey: ['category-purposes', { isActive: true }],
        queryFn: () => categoryPurposesService.list({ isActive: true }),
    })

    const categoryPurposes = purposesData?.data || []

    const description = form.watch('description')
    const categoryPurposeId = form.watch('categoryPurposeId')
    const selectedPurpose = categoryPurposes.find(
        (p) => p.categoryPurposeId === categoryPurposeId,
    )

    return (
        <div className="max-w-2xl mx-auto">
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    {/* Campos */}
                    <div className="grid gap-6">
                        {/* Descrição */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('categories.form.description')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t(
                                                'categories.form.descriptionPlaceholder',
                                            )}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Finalidade */}
                        <FormField
                            control={form.control}
                            name="categoryPurposeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('categories.form.purpose')}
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
                                        disabled={purposesLoading}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue
                                                    placeholder={t(
                                                        'categories.form.purposePlaceholder',
                                                    )}
                                                />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {categoryPurposes.map((purpose) => (
                                                <SelectItem
                                                    key={
                                                        purpose.categoryPurposeId
                                                    }
                                                    value={String(
                                                        purpose.categoryPurposeId,
                                                    )}
                                                >
                                                    {t(`kind.${purpose.code}`, {
                                                        defaultValue:
                                                            purpose.name,
                                                    })}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    {/* Preview / Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {t('categories.form.infoTitle')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <InfoRow
                                label={t('categories.descriptionLabel')}
                                value={
                                    description ||
                                    t('categories.form.notInformed')
                                }
                            />
                            <InfoRow
                                label={t('categories.purpose')}
                                value={
                                    selectedPurpose?.name ||
                                    t('categories.form.notSelected')
                                }
                            />
                            <InfoRow
                                label={t('categories.form.availableFor')}
                                value={
                                    // categoria criada pelo admin é global; a
                                    // pessoal é de quem a criou no app
                                    !initialData || initialData.isGlobal
                                        ? t('categories.form.availableGlobal')
                                        : t('categories.form.availablePersonal')
                                }
                            />
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <FormActions
                        onCancel={onCancel}
                        onSubmitLabel={
                            isEdit
                                ? t('categories.form.saveChanges')
                                : t('categories.form.saveNew')
                        }
                        isSubmitting={isLoading}
                        submitDisabled={!form.formState.isValid}
                    />
                </form>
            </Form>
        </div>
    )
}
