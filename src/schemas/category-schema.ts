import { z } from 'zod'

import { zodMessage as zm } from '../i18n'

export const createCategorySchema = z.object({
    description: z
        .string()
        .min(3, zm('validation.descMin3'))
        .max(100, zm('validation.descMax100'))
        .trim(),
    categoryPurposeId: z.coerce
        .number()
        .positive(zm('validation.purposeRequired')),
})

export type CreateCategoryFormData = z.infer<typeof createCategorySchema>
