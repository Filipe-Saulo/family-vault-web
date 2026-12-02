// src/schemas/user-schema.ts
import { z } from 'zod'

import i18n, { zodMessage as zm } from '../i18n'

// Função para validar telefone brasileiro
const validateBrazilianPhone = (phone: string) => {
    // Remove tudo que não é número
    const cleaned = phone.replace(/\D/g, '')

    // Valida DDD (11 a 99)
    if (cleaned.length >= 2) {
        const ddd = parseInt(cleaned.substring(0, 2))
        if (ddd < 11 || ddd > 99) return false
    }

    // Para celular: 9 dígitos após DDD (total 11)
    // Para fixo: 8 dígitos após DDD (total 10)
    return cleaned.length === 11 || cleaned.length === 10
}

// campo vazio não vira 0: é recusado como obrigatório
const ageSchema = z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(v)),
    z
        .number(zm('validation.ageRequired'))
        .refine((val) => !isNaN(val), zm('validation.ageNumber'))
        .min(0, zm('validation.ageMin'))
        .max(150, zm('validation.ageMax')),
)

// regra de senha compartilhada (criação, troca e definição de senha)
export const passwordRule = z
    .string()
    .min(6, zm('validation.passwordMin'))
    .regex(/[A-Z]/, zm('validation.passwordUpper'))
    .regex(/[a-z]/, zm('validation.passwordLower'))
    .regex(/\d/, zm('validation.passwordNumber'))

export const createUserSchema = z
    .object({
        role: z.enum(['Administrator', 'User']),
        phoneNumber: z
            .string()
            .max(17, zm('validation.phoneMax'))
            .refine(
                (v) => v === '' || validateBrazilianPhone(v),
                zm('validation.phoneInvalid'),
            ),
        email: z
            .string()
            .email(zm('validation.emailInvalid'))
            .optional()
            .or(z.literal('')),
        firstName: z
            .string()
            .min(2, zm('validation.firstNameMin'))
            .max(30, zm('validation.firstNameMax'))
            .trim(),
        lastName: z
            .string()
            .min(2, zm('validation.lastNameMin'))
            .max(70, zm('validation.lastNameMax'))
            .trim(),
        age: ageSchema,
        currency: z.string().optional(),
        password: passwordRule,
        passwordConfirm: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirm, {
        error: () => i18n.t('validation.passwordMismatch'),
        path: ['passwordConfirm'],
    })
    .superRefine((data, ctx) => {
        if (data.role === 'Administrator' && !data.email) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.emailRequiredAdmin'),
                path: ['email'],
            })
        }
        if (data.role === 'User' && !data.phoneNumber) {
            ctx.addIssue({
                code: 'custom',
                message: i18n.t('validation.phoneRequiredUser'),
                path: ['phoneNumber'],
            })
        }
    })

export type CreateUserFormData = z.infer<typeof createUserSchema>

export const updateUserSchema = z.object({
    firstName: z
        .string()
        .min(2, zm('validation.firstNameMin'))
        .max(30, zm('validation.firstNameMax'))
        .trim(),
    lastName: z
        .string()
        .min(2, zm('validation.lastNameMin'))
        .max(70, zm('validation.lastNameMax'))
        .trim(),
    age: ageSchema,
    currency: z.string().optional(),
})

export type UpdateUserFormData = z.infer<typeof updateUserSchema>

// o dado de login do novo papel só é exigido quando a conta ainda não o tem
export const createChangeUserRoleSchema = (user: {
    email: string | null
    phoneNumber: string | null
}) =>
    z
        .object({
            role: z.enum(['Administrator', 'User']),
            email: z
                .string()
                .email(zm('validation.emailInvalid'))
                .optional()
                .or(z.literal('')),
            phoneNumber: z
                .string()
                .max(17, zm('validation.phoneMax'))
                .refine(
                    (v) => v === '' || validateBrazilianPhone(v),
                    zm('validation.phoneInvalid'),
                )
                .optional(),
        })
        .superRefine((data, ctx) => {
            if (data.role === 'Administrator' && !user.email && !data.email) {
                ctx.addIssue({
                    code: 'custom',
                    message: i18n.t('validation.emailRequiredAdmin'),
                    path: ['email'],
                })
            }
            if (
                data.role === 'User' &&
                !user.phoneNumber &&
                !data.phoneNumber
            ) {
                ctx.addIssue({
                    code: 'custom',
                    message: i18n.t('validation.phoneRequiredUser'),
                    path: ['phoneNumber'],
                })
            }
        })

export type ChangeUserRoleFormData = z.infer<
    ReturnType<typeof createChangeUserRoleSchema>
>
