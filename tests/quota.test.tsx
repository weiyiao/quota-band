import { expect, mock, test } from 'claude-code/testing'

const NOW = Date.parse('2026-12-24T08:00:00Z')
const band = (bodyColumns: number) => ({
  plugin: 'quota-band',
  component: 'AbovePrompt' as const,
  requestId: 'band',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10,
    bodyColumns, scroll: { offset: 0, bodyRows: 10 }, view: {},
  },
})
const usage = (five: number, seven: number) => [
  { kind: 'five_hour', percentUsed: five, resetsAt: '2026-12-24T12:10:00.000Z' },
  { kind: 'seven_day', percentUsed: seven, resetsAt: '2026-12-27T16:30:00.000Z' },
]

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  for (const columns of [40, 120]) {
    test(`${surface} ${columns}: 無資料、門檻顏色、倒數、過期`, async ($, on) => {
      const clock = mock.clock(on, { now: NOW })
      let limits: ReturnType<typeof usage> = []
      on('session.usage', () => ({
        value: { startedAt: NOW, context: {} as never, rateLimits: limits },
      }))
      on('session.start', (_, e) => ({ cwd: e.cwd }))
      await $.session.start({ cwd: '/', surface, isInteractive: true })
      const ui = await $.ui.mount({ ...band(columns), surface })
      const has = async (text: RegExp) => (await ui.find({ type: 'Text', text }))
      expect(await has(/尚無資料/)).toBeDefined()

      const colors = async (five: number, seven: number) => {
        limits = usage(five, seven)
        await clock.advance(30_000)
        const f = await has(new RegExp(`剩餘 ${100 - five}%`))
        const s = await has(new RegExp(`剩餘 ${100 - seven}%`))
        return [f?.props.color, s?.props.color]
      }
      expect(await colors(17, 80)).toEqual([undefined, undefined])
      expect(await has(/12\/24（四）20:10 重設，還有 4 小時 10 分/)).toBeDefined()
      expect(await has(/12\/28（一）00:30 重設，還有 3 天 8 小時/)).toBeDefined()
      expect(await colors(80.5, 90)).toEqual(['warning', 'warning'])
      expect(await colors(90.5, 100)).toEqual(['error', 'error'])

      await clock.set(Date.parse('2026-12-24T12:11:00Z'))
      expect(await has(/已於 12\/24（四）20:10 重設，等待新資料/)).toBeDefined()
      expect(await has(/剩餘 —/)).toBeDefined()
      await ui.unmount()
    })
  }
}
