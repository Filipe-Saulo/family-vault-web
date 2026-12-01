import i18n from '../i18n'

// Login válido, mas sem o papel de Administrador
export class NotAdminError extends Error {
    constructor(message = i18n.t('errors.noPermission')) {
        super(message)
        this.name = 'NotAdminError'
    }
}
