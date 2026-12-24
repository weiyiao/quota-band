import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { describe } from './format'

const snapshot = atom({ plugin: 'quota-band', key: 'snapshot' } as const, null, {
  shape: 'snapshot-1',
})

const ROWS = [
  { kind: 'five_hour', label: '5 小時額度' },
  { kind: 'seven_day', label: '每週額度' },
] as const

// 只讀引擎已有的數字，不發出 API 請求，也不耗用額度。
async function refresh($: EngineInterface) {
  const now = await $.clock.now()
  const { rateLimits } = await $.session.usage()
  await update($, snapshot, () => ({ now, limits: rateLimits }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await refresh($)
    $.clock.every(30_000, () => void refresh($))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await refresh($)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const current = await read($, snapshot)
    const isNarrow = e.props.bodyColumns < 76
    const isTerminal = e.surface === 'terminal'

    return (
      <Box flexDirection="column" gap={isNarrow && !isTerminal ? 'xs' : 0}>
        {ROWS.map(({ kind, label }) => {
          const quota = describe(
            current?.limits.find(limit => limit.kind === kind),
            current?.now ?? 0,
          )
          const bar = (
            <Box
              width={isNarrow ? '100%' : 20}
              height={isTerminal ? 1 : 0.3}
              backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
            >
              {quota.left !== null && quota.left > 0 && (
                <Box
                  width={`${Math.max(1, Math.round(quota.left))}%`}
                  height={isTerminal ? 1 : 0.3}
                  backgroundColor={quota.color}
                />
              )}
            </Box>
          )
          const percent = (
            <Text
              tabular
              weight="semibold"
              color={quota.color === 'success' ? undefined : quota.color}
            >
              {quota.left === null ? '剩餘 —' : `剩餘 ${quota.left}%`}
            </Text>
          )

          return isNarrow ? (
            <Box flexDirection="column">
              <Box flexWrap="wrap" columnGap={1}>
                <Text>{label}</Text>
                {percent}
                <Text dimColor tabular>{quota.detail}</Text>
              </Box>
              {bar}
            </Box>
          ) : (
            <Box gap={1} alignItems="center">
              <Box width={11}><Text>{label}</Text></Box>
              {bar}
              <Box width={11}>{percent}</Box>
              <Text dimColor tabular>{quota.detail}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
