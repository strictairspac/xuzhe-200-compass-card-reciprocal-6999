import { fields, seedRecords } from '../domain/records'
import { controls } from '../domain/controls'
import { readRole, readState, writeRole, writeState } from './storage'
import { evaluate } from '../domain/analysis'
import { validateFields } from './validation'
import type { Item, Parameters, Role, Snapshot, State } from './types'

const clone = <T,>(value: T): T => structuredClone(value)

function baseState(): State {
  return { items: clone(seedRecords), runs: [], handoffs: [], role: 'operator' }
}

export function createWorkspace() {
  // 演示身份按标签页独立：另一位录入员切换身份或助教用复核员页面时，不会改变本页权限。
  // 新标签页没有会话身份时沿用记录里的身份，保持和旧版相同的首次进入体验。
  let role: Role = readRole() ?? readState()?.role ?? 'operator'
  let current: State = { ...(readState() ?? baseState()), role }
  const observers = new Set<() => void>()

  /**
   * 每次写入都先读回存储里的最新版本，只在本页要改的字段上合并。
   * 两个标签页先后保存不同记录时，不会把对方刚写入的读数或演算整份覆盖掉。
   * 写后回读校验：若另一标签页恰好在我们写入后又改了存储，则在新版本上重新合并。
   */
  function commit(mutate: (state: State) => State) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const latest = readState()
      const next = { ...mutate(latest ? { ...latest, role } : current), role }
      const error = writeState(next)
      if (error) return error
      const after = readState()
      if (!after || JSON.stringify(after) === JSON.stringify(next)) {
        current = next
        for (const refresh of observers) refresh()
        return ''
      }
      current = { ...after, role }
    }
    for (const refresh of observers) refresh()
    return '同时有其他页面在保存，本次更改未能写入，请重试。'
  }

  function publish() {
    if (observers.size) for (const refresh of observers) refresh()
  }

  return {
    state: () => current,
    subscribe(refresh: () => void) {
      observers.add(refresh)
      return () => { observers.delete(refresh) }
    },
    /** 其他标签页写入后重新装载，避免本页继续拿旧副本计算或显示。 */
    sync() {
      const latest = readState()
      if (!latest) return
      const merged = { ...latest, role }
      // 内容没变就不触发整页重算，避免两个标签页之间来回刷新。
      if (JSON.stringify(merged) === JSON.stringify(current)) return
      current = merged
      publish()
    },
    role(next: Role) {
      if (next === role) return ''
      role = next
      writeRole(next)
      // 其它标签页读取的是记录快照，不含当前身份；这里只更新本页副本。
      current = { ...current, role }
      publish()
      return ''
    },
    save(source: Item) {
      if (role !== 'operator') return '当前身份仅可查看原始记录。'
      const item = { ...source, name: source.name.trim(), group: source.group.trim(), values: { ...source.values } }
      if (!item.name || !item.group) return '请填写记录名称和分组。'
      const error = validateFields(fields, item.values)
      if (error) return error
      const id = item.id || crypto.randomUUID()
      return commit(state => {
        const exists = state.items.some(existing => existing.id === id)
        const items = exists
          ? state.items.map(existing => existing.id === id ? { ...item, id } : existing)
          : [...state.items, { ...item, id }]
        return { ...state, items }
      })
    },
    remove(id: string) {
      if (role !== 'operator') return '当前身份仅可查看原始记录。'
      return commit(state => ({ ...state, items: state.items.filter(item => item.id !== id) }))
    },
    run(parameters: Parameters, scenario: string, selected: string[]) {
      if (role === 'reader') return '访客仅可查看已有结论。'
      const error = validateFields(controls, parameters)
      if (error) return error
      const latest = readState()
      const pool = latest ? latest.items : current.items
      const items = pool.filter(item => selected.includes(item.id))
      if (!items.length) return '请至少选择一条记录。'
      let run: Snapshot
      try {
        run = {
          id: crypto.randomUUID(),
          at: new Date().toISOString(),
          scenario,
          parameters: { ...parameters },
          inputs: items.map(item => item.name + ' · ' + item.id),
          result: evaluate(items, parameters),
        }
      } catch {
        return '演算未完成，请检查当前输入和参数。'
      }
      return commit(state => ({ ...state, runs: [run, ...state.runs] }))
    },
    sign(runId: string, note: string) {
      if (role !== 'reviewer') return '请切换到复核员后签发。'
      if (!note.trim()) return '请填写交接说明。'
      const latest = readState()
      const pool = latest ?? current
      if (!pool.runs.some(run => run.id === runId)) return '这份演算记录已经不存在。'
      if (pool.handoffs.some(handoff => handoff.runId === runId)) return '这份记录已签发。'
      const handoffs = [{ runId, at: new Date().toISOString(), note: note.trim() }, ...pool.handoffs]
      return commit(state => ({ ...state, handoffs }))
    },
  }
}

export const workspace = createWorkspace()
