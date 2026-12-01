import { Search, X } from 'lucide-react'
import { type FormEvent, type ReactNode, useId } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '../button'
import { Input } from '../input'
import { Separator } from '../separator'

interface FilterPanelProps {
    title?: string

    searchValue?: string
    onSearchValueChange?: (value: string) => void

    onSearch?: () => void
    onClear?: () => void
    onClose?: () => void

    isSearching?: boolean

    /** filtros extras (select, checkbox, etc) */
    extraFilters?: ReactNode
}

export function FilterPanel({
    title,
    searchValue,
    onSearchValueChange,
    onSearch,
    onClear,
    onClose,
    isSearching = false,
    extraFilters,
}: FilterPanelProps) {
    const { t } = useTranslation()
    const searchId = useId()

    // Formulário: Enter em qualquer campo aplica os filtros, como o botão Aplicar
    function handleSubmit(e: FormEvent) {
        e.preventDefault()
        if (!isSearching) onSearch?.()
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-lg border bg-background p-4 space-y-4"
        >
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">
                    {title ?? t('common.filters')}
                </h3>

                {onClose && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t('common.closeFilters')}
                        onClick={onClose}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>

            <div className="space-y-3">
                {onSearchValueChange && (
                    <>
                        <label htmlFor={searchId} className="sr-only">
                            {t('common.search')}
                        </label>
                        <Input
                            id={searchId}
                            placeholder={t('common.searchPlaceholder')}
                            value={searchValue}
                            onChange={(e) =>
                                onSearchValueChange(e.target.value)
                            }
                        />
                    </>
                )}

                {extraFilters}

                <Separator />

                <div className="flex justify-end gap-2">
                    {onClear && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClear}
                            disabled={isSearching}
                        >
                            {t('common.clear')}
                        </Button>
                    )}

                    {onSearch && (
                        <Button type="submit" disabled={isSearching}>
                            <Search className="mr-2 h-4 w-4" />
                            {t('common.apply')}
                        </Button>
                    )}
                </div>
            </div>
        </form>
    )
}
