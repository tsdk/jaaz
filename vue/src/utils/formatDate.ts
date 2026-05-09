import { i18n } from '@/i18n'

export function formatDate(isoString: string): string {
    if (!isoString) return ''
    const date = new Date(isoString)
    const loc = i18n.global.locale
    const locale =
      typeof loc === 'string' ? loc : (loc as { value: string }).value || 'en'
    return date.toLocaleString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  
