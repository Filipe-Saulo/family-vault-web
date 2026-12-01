import { Globe } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'

import {
    getLanguagePreference,
    type LanguagePreference,
    setLanguagePreference,
    subscribeLanguagePreference,
} from '../../i18n'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './select'

export function LanguageSelect() {
    const { t } = useTranslation()
    const preference = useSyncExternalStore(
        subscribeLanguagePreference,
        getLanguagePreference,
    )

    return (
        <Select
            value={preference}
            onValueChange={(next) =>
                setLanguagePreference(next as LanguagePreference)
            }
        >
            <SelectTrigger
                size="sm"
                aria-label={t('language.label')}
                className="gap-1.5"
            >
                <Globe className="h-4 w-4" />
                <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" position="popper">
                <SelectItem value="system">
                    {t('language.automatic')}
                </SelectItem>
                <SelectItem value="pt-BR">Português</SelectItem>
                <SelectItem value="en">English</SelectItem>
            </SelectContent>
        </Select>
    )
}
