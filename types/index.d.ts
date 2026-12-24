/** 一個額度視窗：已用百分比（0–100）與 ISO 8601 重設時間。 */
export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

/** 引擎最近一次的額度讀數，以及畫面用來倒數的現在時間（毫秒）。 */
export type Snapshot = { now: number; limits: Limit[] }

declare module 'claude-code' {
  interface PluginState {
    'quota-band': { snapshot: Shaped<Snapshot | null> }
  }
}
