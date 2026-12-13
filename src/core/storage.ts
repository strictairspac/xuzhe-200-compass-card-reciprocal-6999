import { meta } from './workspace'
import type { Role, State } from './types'

export const workspaceKey = meta.slug + ':workspace:v1'
const roleKey = meta.slug + ':role:v1'
const roles: Role[] = ['operator', 'reviewer', 'reader']

function validRole(value: unknown): value is Role {
  return typeof value === 'string' && (roles as string[]).includes(value)
}

export function readState(): State | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(workspaceKey) ?? 'null')
    if (!data || !Array.isArray(data.items) || !Array.isArray(data.runs) || !Array.isArray(data.handoffs)) return
    return {
      items: data.items,
      runs: data.runs,
      handoffs: data.handoffs,
      role: validRole(data.role) ? data.role : 'operator',
    }
  } catch {
    return undefined
  }
}

export function writeState(state: State) {
  try {
    localStorage.setItem(workspaceKey, JSON.stringify(state))
    return ''
  } catch {
    return '浏览器无法保存本次更改，请释放存储空间后重试，或先导出交接凭证。'
  }
}

/** 演示身份按标签页保存：同一浏览器的另一位录入员切换身份不会影响本页。 */
export function readRole(): Role | undefined {
  try {
    const value = sessionStorage.getItem(roleKey)
    return validRole(value) ? value : undefined
  } catch {
    return undefined
  }
}

export function writeRole(role: Role) {
  try {
    sessionStorage.setItem(roleKey, role)
  } catch {
    /* 存储被禁用时仅影响本页刷新后的身份，不影响记录。 */
  }
}
