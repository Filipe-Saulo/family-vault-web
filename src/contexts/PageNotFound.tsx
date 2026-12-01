import { useTranslation } from 'react-i18next'

function PageNotFound() {
    const { t } = useTranslation()

    return <div>{t('notFound.title')}</div>
}

export default PageNotFound
