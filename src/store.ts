import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import { workspace } from './core/state'
import { workspaceKey } from './core/storage'

export const useWorkspace = defineStore('workspace', () => {
  const state = shallowRef(workspace.state())
  workspace.subscribe(() => { state.value = workspace.state() })
  // 另一标签页保存后，本页重新装载存储中的最新状态，不再继续用旧副本。
  // 同一标签页内也会收到事件，由 sync 对比内容后决定是否刷新，代价很小。
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
      if (event.key !== workspaceKey || !event.newValue) return
      workspace.sync()
    })
  }
  return { state }
})

export { workspace }
