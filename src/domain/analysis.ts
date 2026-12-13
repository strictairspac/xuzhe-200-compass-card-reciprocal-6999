import type { Finding, Item, Parameters, Result } from '../core/types'
import { numberLabel as format } from '../core/workspace'
import { buildRetestPlan } from './retest'

function signed(angle: number) {
  return (angle % 360 + 540) % 360 - 180
}

function center(angles: number[]) {
  if (!angles.length) return undefined
  const rad = Math.PI / 180
  const sine = angles.reduce((sum, angle) => sum + Math.sin(angle * rad), 0)
  const cosine = angles.reduce((sum, angle) => sum + Math.cos(angle * rad), 0)
  if (Math.hypot(sine, cosine) / angles.length < 1e-6) return undefined
  return signed(Math.atan2(sine, cosine) / rad)
}

export function evaluate(items: Item[], parameters: Parameters): Result {
  const closureLimit = Number(parameters.closure)
  const offsetLimit = Number(parameters.offset)
  const rows = items.map(item => {
    const [reference, out, back] = ['reference', 'out', 'back'].map(key => Number(item.values[key]))
    const reverse = back + 180
    const closure = Math.abs(signed(out - reverse))
    const average = center([out, reverse])
    const offset = average === undefined ? undefined : signed(average - reference)
    const good = offset !== undefined && Math.abs(offset) <= offsetLimit && closure <= closureLimit
    return { item, closure, offset, good }
  })
  const accepted = rows.filter(row => row.good)
  const average = center(accepted.flatMap(row => row.offset === undefined ? [] : [row.offset]))
  const findings: Finding[] = rows.map(row => ({
    id: row.item.id, title: row.item.name, value: row.offset === undefined ? '方向无法定心' : `${format(row.offset)}°`,
    tone: row.good ? 'good' : 'warn', detail: `往返闭合差 ${format(row.closure)}°。${row.good ? '本点通过，进入平均。' : '请按原基线重新读向。'}`,
  }))
  return {
    headline: !rows.length ? '等待成对读数' : accepted.length < rows.length ? '有站点需要复测' : '所选站点均符合方案',
    summary: '反向读数已换算到去向。正偏差表示顺时针偏离基线，课前可按相反符号校正演示罗盘。',
    metrics: [
      { label: '复核通过', value: `${accepted.length} / ${rows.length}`, detail: '同时满足往返闭合和方向偏差' },
      { label: '通过站点圆均差', value: average === undefined ? '待定' : `${format(average)}°`, detail: '按单位向量合成方向' },
      { label: '最宽闭合差', value: `${format(Math.max(0, ...rows.map(row => row.closure)))}°`, detail: '成对读数反向化后的最大差' },
    ], findings,
    plot: { title: '各站带符号偏差', unit: '°', variant: 'bars', marks: rows.flatMap(row =>
      row.offset === undefined ? [] : [{ label: row.item.name, value: row.offset }]) },
    retest: buildRetestPlan(rows),
  }
}
