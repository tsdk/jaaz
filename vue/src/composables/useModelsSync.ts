import { listModels } from '@/api/model'
import type { ToolInfo } from '@/api/model'
import { useConfigsStore } from '@/stores/configs'
import { useQuery } from '@tanstack/vue-query'
import { watch } from 'vue'

/** 同步模型列表到 Pinia（对齐原 React ConfigsProvider） */
export function useModelsSync() {
  const store = useConfigsStore()

  const { data: modelList, refetch } = useQuery({
    queryKey: ['list_models_2'],
    queryFn: () => listModels(),
    staleTime: 1000,
    placeholderData: (prev) => prev,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true,
  })

  watch(
    modelList,
    (list) => {
      if (!list) return
      const llmModels = list.llm ?? []
      const toolList = list.tools ?? []

      store.setTextModels(llmModels)
      store.setAllTools(toolList)

      const saved = localStorage.getItem('text_model')
      const found =
        saved &&
        llmModels.find((m) => `${m.provider}:${m.model}` === saved)
      if (found) {
        store.setTextModel(found)
      } else {
        store.setTextModel(llmModels.find((m) => m.type === 'text'))
      }

      let selected: ToolInfo[] = toolList
      const disabledJson = localStorage.getItem('disabled_tool_ids')
      if (disabledJson) {
        try {
          const disabled = JSON.parse(disabledJson) as string[]
          selected = toolList.filter((t) => !disabled.includes(t.id))
        } catch {
          /* ignore */
        }
      }
      store.setSelectedTools(selected)

      if (llmModels.length === 0 || toolList.length === 0) {
        store.setShowLoginDialog(true)
      }
    },
    { immediate: true }
  )

  return { refreshModels: refetch }
}
