import type { Item, RetestPlan, RetestSlot } from '../core/types'

type Fallback = 'one-way' | 'stop'

/** 每个练习组的用线。北门是甲组唯一的线，其余四组共用西梯口。 */
export type TrainingLine = { stationId: string; group: string; fallback: Fallback }

export const trainingLines: TrainingLine[] = [
  { stationId: '200-1', group: '甲组', fallback: 'stop' },
  { stationId: '200-5', group: '乙组', fallback: 'one-way' },
  { stationId: '200-5', group: '丙组', fallback: 'one-way' },
  { stationId: '200-5', group: '丁组', fallback: 'one-way' },
  { stationId: '200-5', group: '戊组', fallback: 'one-way' },
]

const groupOrder = ['甲组', '乙组', '丙组', '丁组', '戊组']

type Status = { status: 'full' | 'one-way' | 'stop'; stationId?: string }

function groupStatuses(retested: Set<string>, failing: Set<string>) {
  const groups = [...new Set(trainingLines.map(line => line.group))]
    .sort((a, b) => groupOrder.indexOf(a) - groupOrder.indexOf(b))
  const statuses = new Map<string, Status>()
  for (const group of groups) {
    const lines = trainingLines.filter(line => line.group === group)
    // 通过或已复测的线可以练完整往返。
    const ready = lines.find(line => !failing.has(line.stationId) || retested.has(line.stationId))
    if (ready) {
      statuses.set(group, { status: 'full', stationId: ready.stationId })
      continue
    }
    // 没轮到复测时，允许单向练习的线让该组仍能开练。
    const fallback = lines.find(line => line.fallback === 'one-way')
    statuses.set(group, fallback
      ? { status: 'one-way', stationId: fallback.stationId }
      : { status: 'stop', stationId: lines[0]?.stationId })
  }
  return statuses
}

function count(statuses: Map<string, Status>, status: Status['status']) {
  return [...statuses.values()].filter(item => item.status === status).length
}

function groupsWith(statuses: Map<string, Status>, status: Status['status']) {
  return [...statuses.entries()].filter(([, item]) => item.status === status).map(([group]) => group)
}

function slot(item: Item, statuses: Map<string, Status>): RetestSlot {
  const full = groupsWith(statuses, 'full')
  const oneWay = groupsWith(statuses, 'one-way')
  const stopped = groupsWith(statuses, 'stop')
  const parts: string[] = []
  if (full.length) parts.push(`${full.join('、')}练完整往返`)
  if (oneWay.length) parts.push(`${oneWay.join('、')}先做单向练习`)
  if (stopped.length) parts.push(`${stopped.join('、')}暂不能开练`)
  return {
    stationId: item.id,
    stationName: item.name,
    groups: full,
    oneWayGroups: oneWay,
    stoppedGroups: stopped,
    detail: parts.length ? parts.join('；') + '。' : '本组没有依赖这条线的练习组。',
  }
}

/**
 * 一课只复测一条线。先保证每组都能开练（没有组因选线而停练），
 * 再让本节练完整往返的组尽量多；下一节按同样口径排剩余站点。
 */
export function buildRetestPlan(rows: { item: Item; good: boolean }[]): RetestPlan {
  const failing = new Set(rows.filter(row => !row.good).map(row => row.item.id))
  const candidates = rows.filter(row => !row.good).map(row => row.item)
  if (!candidates.length) {
    return { thisClass: null, nextClass: null, note: '六站均通过，本节无需复测，各组按原线练习往返。' }
  }

  // 一课选一条：停练组最少优先，其次是本节练完整往返的组数最多。
  const better = (a: Map<string, Status>, b: Map<string, Status>) =>
    count(a, 'stop') < count(b, 'stop') ||
    (count(a, 'stop') === count(b, 'stop') && count(a, 'full') > count(b, 'full'))
  function pick(pool: Item[], already: string[]) {
    let best = pool[0]
    let bestStatuses = groupStatuses(new Set([...already, best.id]), failing)
    for (const candidate of pool.slice(1)) {
      const statuses = groupStatuses(new Set([...already, candidate.id]), failing)
      if (better(statuses, bestStatuses)) {
        best = candidate
        bestStatuses = statuses
      }
    }
    return { station: best, statuses: bestStatuses }
  }

  const first = pick(candidates, [])
  const thisClass = slot(first.station, first.statuses)

  const remaining = candidates.filter(candidate => candidate.id !== first.station.id)
  let nextClass: RetestSlot | null = null
  if (remaining.length) {
    const second = pick(remaining, [first.station.id])
    nextClass = slot(second.station, second.statuses)
    const later = remaining.filter(candidate => candidate.id !== second.station.id)
    if (later.length) nextClass.detail += `另有 ${later.length} 站排入后续课次。`
  }

  const note = `本节复测${thisClass.stationName}` +
    (nextClass ? `，下节复测${nextClass.stationName}。` : '。') +
    `本节${thisClass.groups.length ? thisClass.groups.join('、') + '练完整往返' : '没有组能练完整往返'}` +
    (thisClass.oneWayGroups.length ? `，${thisClass.oneWayGroups.join('、')}先做单向练习` : '') +
    (thisClass.stoppedGroups.length ? `，${thisClass.stoppedGroups.join('、')}停练` : '') + '。'

  return { thisClass, nextClass, note }
}
