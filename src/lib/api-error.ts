import axios from 'axios'

import i18n from '../i18n'
import type { ApiErrorBody } from '../types/base-response'

export function extractApiErrorMessage(
    error: unknown,
    fallback = i18n.t('errors.requestFailed'),
): string {
    if (!axios.isAxiosError<ApiErrorBody>(error)) {
        return fallback
    }

    // A API junta validação e regra de negócio em `message`
    return error.response?.data?.message || fallback
}
