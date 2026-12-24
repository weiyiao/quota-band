import type { Limit } from '../types'

const MINUTE = 60_000
const TAIPEI_OFFSET = 8 * 60 * MINUTE // 台北固定 UTC+8，無日光節約時間
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

const two = (n: number) => String(n).padStart(2, '0')

export function taipeiTime(ms: number): string {
  const d = new Date(ms + TAIPEI_OFFSET)
  const day = `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WEEKDAYS[d.getUTCDay()]}）`

  return `${day}${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`
}

export function countdown(ms: number): string {
  const total = Math.ceil(ms / MINUTE)
  const days = Math.floor(total / 1440)
  const hours = Math.floor((total % 1440) / 60)
  const minutes = total % 60

  if (days > 0) return `${days} 天 ${hours} 小時`
  if (hours > 0) return `${hours} 小時 ${minutes} 分`

  return `${minutes} 分`
}

export type Quota = {
  /** 剩餘百分比；null 表示目前沒有有效讀數。 */
  left: number | null
  color: 'success' | 'warning' | 'error'
  detail: string
}

export function describe(
  limit: Limit | undefined,
  now: number,
): Quota {
  if (!limit) {
    return { left: null, color: 'success', detail: '尚無資料，等待 Claude 回應' }
  }

  const resetsAt = limit.resetsAt ? Date.parse(limit.resetsAt) : NaN

  // 過了重設時間，舊讀數就失效；新數值要等下一次回應，不自行推算。
  if (resetsAt <= now) {
    return {
      left: null,
      color: 'success',
      detail: `已於 ${taipeiTime(resetsAt)} 重設，等待新資料`,
    }
  }

  const left = Math.max(0, Math.round((100 - limit.percentUsed) * 10) / 10)
  const color = left < 10 ? 'error' : left < 20 ? 'warning' : 'success'
  const detail = Number.isNaN(resetsAt)
    ? '未提供重設時間'
    : `${taipeiTime(resetsAt)} 重設，還有 ${countdown(resetsAt - now)}`

  return { left, color, detail }
}
