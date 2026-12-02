import i18n, { getLocale } from '../i18n'
import type { RecurringDayRule } from '../types/transaction'

// sufixo ordinal do idioma ativo (pt: "º"; en: st/nd/rd/th)
function ordinalSuffix(n: number): string {
    const category = new Intl.PluralRules(getLocale(), {
        type: 'ordinal',
    }).select(n)
    return i18n.t(`recurring.ordinal.${category}`)
}

// texto legível da regra do dia: "todo dia 5" / "5º dia útil"
export function describeDayRule(
    dayRule: RecurringDayRule,
    dayValue: number,
): string {
    if (dayRule === 'BusinessDay') {
        return i18n.t('recurring.rule.businessDay', {
            n: dayValue,
            suffix: ordinalSuffix(dayValue),
        })
    }
    return i18n.t('recurring.rule.fixedDay', { day: dayValue })
}
