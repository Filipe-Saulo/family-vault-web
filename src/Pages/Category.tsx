import { useQuery } from '@tanstack/react-query'
import { Filter, Loader2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AppShell } from '../components/AppShell'
import CategoryForm from '../components/Category/CategoryForm'
import { CategoryList } from '../components/Category/CategoryList'
import { Button } from '../components/ui/button'
import { FilterPanel } from '../components/ui/common/FilterPanel'
import { PageHeader } from '../components/ui/common/PageHeader'
import { PageState } from '../components/ui/common/PageState'
import { Pagination } from '../components/ui/common/Pagination'
import { useAuth } from '../contexts/AuthContext'
import { useCrudMutations } from '../hooks/use-crud-mutations'
import { queryKeys } from '../lib/query-keys'
import type { CreateCategoryFormData } from '../schemas/category-schema'
import { categoriesService } from '../services/category/category-service'
import type { ICategory, ICategoryQueryRequest } from '../types/category'

function Category() {
    const { t } = useTranslation()
    const { roles, permissions } = useAuth()
    const [showForm, setShowForm] = useState(false)
    const [editingCategory, setEditingCategory] = useState<ICategory | null>(
        null,
    )
    const [filters, setFilters] = useState<ICategoryQueryRequest>({
        pageNumber: 1,
        pageSize: 20,
        description: undefined,
        categoryPurposeId: undefined,
    })
    const [searchTerm, setSearchTerm] = useState('')
    const [showFilterPanel, setShowFilterPanel] = useState(false)

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: queryKeys.categories.list(filters),
        queryFn: () => categoriesService.list(filters),
    })

    const categories = data?.data?.items || []
    const pagingInfo = data?.data

    const {
        createMutation,
        updateMutation,
        deleteMutation,
        isSaving,
        deletingId,
    } = useCrudMutations({
        service: categoriesService,
        messages: {
            created: t('categories.created'),
            updated: t('categories.updated'),
            deleted: t('categories.deleted'),
        },
        invalidate: [queryKeys.categories.all, queryKeys.dashboard.all],
        // a categoria vem embutida em cada transação
        invalidateOnUpdate: [queryKeys.transactions.all],
        onSaved: () => handleBackToList(),
        onDeleted: () => {
            // excluiu o último item da página: volta uma
            if (categories.length === 1 && (pagingInfo?.pageNumber ?? 1) > 1) {
                handlePageChange(pagingInfo!.pageNumber - 1)
            }
        },
    })

    const handleAddCategory = () => {
        setShowForm(true)
    }

    const handleEditCategory = (category: ICategory) => {
        setEditingCategory(category)
        setShowForm(true)
    }

    const handleBackToList = () => {
        setShowForm(false)
        setEditingCategory(null)
    }

    const handleSubmit = (formData: CreateCategoryFormData) => {
        if (editingCategory) {
            updateMutation.mutate({
                id: editingCategory.categoryId,
                data: formData,
            })
        } else {
            createMutation.mutate(formData)
        }
    }

    const handlePageChange = (pageNumber: number) => {
        setFilters((prev) => ({
            ...prev,
            pageNumber,
        }))
    }

    const handleApplySearch = () => {
        setFilters((prev) => ({
            ...prev,
            pageNumber: 1,
            description: searchTerm || undefined,
        }))
    }

    const handleClearFilters = () => {
        setSearchTerm('')
        setFilters({ pageNumber: 1, pageSize: 20 })
    }

    const handleDeleteCategory = (categoryId: number) => {
        deleteMutation.mutate(categoryId)
    }

    return (
        <AppShell>
            <div className="bg-card rounded-lg shadow">
                {/* Header */}
                <PageHeader
                    title={
                        showForm
                            ? editingCategory
                                ? t('categories.editTitle')
                                : t('categories.newTitle')
                            : t('categories.title')
                    }
                    description={
                        showForm
                            ? editingCategory
                                ? t('categories.editDescription')
                                : t('categories.newDescription')
                            : t('categories.description')
                    }
                    onBack={showForm ? handleBackToList : undefined}
                    backDisabled={isSaving}
                    actions={
                        !showForm && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setShowFilterPanel(!showFilterPanel)
                                    }
                                >
                                    <Filter className="mr-2 h-4 w-4" />
                                    {t('common.filters')}
                                </Button>

                                <Button
                                    onClick={handleAddCategory}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Plus className="mr-2 h-4 w-4" />
                                    )}
                                    {t('categories.newTitle')}
                                </Button>
                            </>
                        )
                    }
                />

                {/* Painel de filtros */}
                {!showForm && showFilterPanel && (
                    <div className="border-b p-4 bg-muted/30">
                        <FilterPanel
                            title={t('categories.filterTitle')}
                            searchValue={searchTerm}
                            onSearchValueChange={setSearchTerm}
                            onSearch={handleApplySearch}
                            onClear={handleClearFilters}
                            onClose={() => setShowFilterPanel(false)}
                        />
                    </div>
                )}

                {/* Conteúdo */}
                <div className="p-6">
                    {showForm ? (
                        <CategoryForm
                            initialData={editingCategory ?? undefined}
                            onSubmit={handleSubmit}
                            onCancel={handleBackToList}
                            isLoading={isSaving}
                        />
                    ) : (
                        <PageState
                            isLoading={isLoading}
                            isError={!!error}
                            isEmpty={categories.length === 0}
                            emptyTitle={t('categories.emptyTitle')}
                            emptyDescription={t('categories.emptyDescription')}
                            emptyAction={
                                <Button onClick={handleAddCategory}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    {t('categories.newTitle')}
                                </Button>
                            }
                            errorAction={
                                <Button
                                    variant="outline"
                                    onClick={() => refetch()}
                                >
                                    {t('common.tryAgain')}
                                </Button>
                            }
                        >
                            <CategoryList
                                categories={categories}
                                onEditCategory={handleEditCategory}
                                onDeleteCategory={handleDeleteCategory}
                                deletingId={deletingId}
                                roles={roles}
                                permissions={permissions}
                            />

                            {pagingInfo && (
                                <Pagination
                                    pageNumber={pagingInfo.pageNumber}
                                    pageSize={pagingInfo.pageSize}
                                    totalCount={pagingInfo.totalCount}
                                    itemCount={categories.length}
                                    itemLabel={t('categories.itemLabel')}
                                    onPageChange={handlePageChange}
                                />
                            )}
                        </PageState>
                    )}
                </div>
            </div>
        </AppShell>
    )
}

export default Category
