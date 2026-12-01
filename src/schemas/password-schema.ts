import { z } from 'zod'

import i18n, { zodMessage as zm } from '../i18n'
import { passwordRule } from './user-schema'

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(1, zm('validation.currentPasswordRequired')),
        password: passwordRule,
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        error: () => i18n.t('validation.passwordMismatch'),
        path: ['passwordConfirm'],
    })

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

export const setUserPasswordSchema = z
    .object({
        password: passwordRule,
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        error: () => i18n.t('validation.passwordMismatch'),
        path: ['passwordConfirm'],
    })

export type SetUserPasswordFormData = z.infer<typeof setUserPasswordSchema>

export const resetPasswordSchema = z
    .object({
        code: z.string().trim().min(1, zm('validation.codeRequired')),
        password: passwordRule,
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        error: () => i18n.t('validation.passwordMismatch'),
        path: ['passwordConfirm'],
    })

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
