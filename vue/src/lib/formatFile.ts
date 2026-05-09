/** 可读文件大小 */
export function formatBytes(bytes: number | undefined | null): string {
  if (bytes == null || Number.isNaN(bytes)) return '—'
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const v = bytes / Math.pow(k, i)
  return `${v.toFixed(i > 0 ? 2 : 0)} ${sizes[i]}`
}

/** 本地化的日期时间（秒级时间戳） */
export function formatDateTime(ts: number | undefined): string {
  if (ts == null) return '—'
  return new Date(ts * 1000).toLocaleString()
}
