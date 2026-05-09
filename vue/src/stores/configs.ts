import type { ModelInfo, ToolInfo } from '@/api/model'
import type { LLMConfig } from '@/types/types'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useConfigsStore = defineStore('configs', () => {
  const initCanvas = ref(false)
  const textModels = ref<ModelInfo[]>([])
  const selectedTools = ref<ToolInfo[]>([])
  const textModel = ref<ModelInfo | undefined>()
  const showInstallDialog = ref(false)
  const showUpdateDialog = ref(false)
  const showSettingsDialog = ref(false)
  const showLoginDialog = ref(false)
  const allTools = ref<ToolInfo[]>([])
  const providers = ref<{ [key: string]: LLMConfig }>({})

  function setInitCanvas(v: boolean) {
    initCanvas.value = v
  }
  function setTextModels(models: ModelInfo[]) {
    textModels.value = models
  }
  function setSelectedTools(tools: ToolInfo[]) {
    selectedTools.value = tools
  }
  function setTextModel(model?: ModelInfo) {
    textModel.value = model
  }
  function setShowInstallDialog(v: boolean) {
    showInstallDialog.value = v
  }
  function setShowUpdateDialog(v: boolean) {
    showUpdateDialog.value = v
  }
  function setShowSettingsDialog(v: boolean) {
    showSettingsDialog.value = v
  }
  function setShowLoginDialog(v: boolean) {
    showLoginDialog.value = v
  }
  function setAllTools(tools: ToolInfo[]) {
    allTools.value = tools
  }
  function setProviders(p: { [key: string]: LLMConfig }) {
    providers.value = p
  }

  return {
    initCanvas,
    setInitCanvas,
    textModels,
    setTextModels,
    selectedTools,
    setSelectedTools,
    textModel,
    setTextModel,
    showInstallDialog,
    setShowInstallDialog,
    showUpdateDialog,
    setShowUpdateDialog,
    showSettingsDialog,
    setShowSettingsDialog,
    showLoginDialog,
    setShowLoginDialog,
    allTools,
    setAllTools,
    providers,
    setProviders,
  }
})
