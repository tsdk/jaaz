<template>
  <DropdownMenuRoot v-model:open="dropdownOpen">
    <DropdownMenuTrigger as-child>
      <UiButton
        size="sm"
        variant="outline"
        type="button"
        class="flex h-8 w-fit max-w-[40%] shrink-0 items-center justify-between overflow-hidden px-2.5"
        :class="
          autoMode
            ? 'border-border bg-background text-muted-foreground'
            : 'border-green-200 bg-green-50 text-primary dark:border-green-900 dark:bg-green-950/40'
        "
      >
        <!-- auto：线框四宫格图标 -->
        <svg
          v-if="autoMode"
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-4 shrink-0"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
          <path d="M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
          <path d="M14 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
          <path d="M14 7l6 0" />
          <path d="M17 4l0 6" />
        </svg>
        <!-- 非 auto：填充应用宫格 + 加号 -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="size-4 shrink-0"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path
            d="M9 3h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z"
          />
          <path
            d="M9 13h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z"
          />
          <path
            d="M19 13h-4a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2z"
          />
          <path
            d="M17 3a1 1 0 0 1 .993 .883l.007 .117v2h2a1 1 0 0 1 .117 1.993l-.117 .007h-2v2a1 1 0 0 1 -1.993 .117l-.007 -.117v-2h-2a1 1 0 0 1 -.117 -1.993l.117 -.007h2v-2a1 1 0 0 1 1 -1z"
          />
        </svg>
      </UiButton>
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent
        side="top"
        align="start"
        :side-offset="8"
        class="z-[100] w-96 select-none rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out"
      >
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div class="font-semibold text-foreground">{{ t('chat.modelSelector.title') }}</div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-muted-foreground">{{ t('chat.modelSelector.auto') }}</span>
            <SwitchRoot
              :checked="autoMode"
              :disabled="activeTab === 'text'"
              class="relative h-[22px] w-[42px] shrink-0 cursor-pointer rounded-full border border-transparent bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:bg-foreground data-[state=unchecked]:bg-muted"
              @update:checked="handleAutoToggle"
            >
              <SwitchThumb
                class="pointer-events-none block size-[18px] translate-x-0.5 rounded-full bg-background shadow-sm ring-0 transition-transform will-change-transform data-[state=checked]:translate-x-[20px]"
              />
            </SwitchRoot>
          </div>
        </div>

        <!-- Tabs -->
        <div class="mx-4 my-2 flex rounded-lg bg-muted p-1">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="flex-1 cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            :class="
              activeTab === tab.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            "
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- List -->
        <ScrollAreaRoot class="max-h-80">
          <ScrollAreaViewport class="max-h-80 px-4 pb-4">
            <template v-if="!hasAnyModels">
              <div class="py-8 text-center text-sm text-muted-foreground">—</div>
            </template>
            <template v-else>
              <DropdownMenuGroup
                v-for="(entry, index) in currentModelEntries"
                :key="entry.provider"
              >
                <DropdownMenuLabel class="px-0 py-2 text-xs font-medium text-muted-foreground">
                  <div class="flex items-center gap-2">
                    <img
                      v-if="entry.icon"
                      :src="entry.icon"
                      :alt="entry.name"
                      class="size-4 shrink-0 rounded-full"
                    />
                    <span
                      v-else
                      class="flex size-4 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground"
                    >
                      {{ entry.name.charAt(0).toUpperCase() }}
                    </span>
                    {{ entry.name }}
                  </div>
                </DropdownMenuLabel>
                <div
                  v-for="model in entry.models"
                  :key="model.key"
                  class="mb-2 flex cursor-pointer items-center justify-between rounded-md p-3 transition-colors last:mb-0 hover:bg-muted/50"
                  @click="handleModelClick(model.key)"
                >
                  <div class="min-w-0 flex-1">
                    <div class="text-sm font-medium leading-snug">{{ model.label }}</div>
                  </div>
                  <div
                    class="pointer-events-none ml-4 flex size-[18px] shrink-0 items-center justify-center rounded border border-border bg-background"
                    :class="[
                      model.selected ? 'border-foreground bg-foreground' : '',
                      autoMode && activeTab !== 'text' ? 'opacity-50' : '',
                    ]"
                  >
                    <Check
                      v-if="model.selected"
                      class="size-3.5 stroke-[3] text-background"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <DropdownMenuSeparator
                  v-if="index < currentModelEntries.length - 1"
                  class="my-2 bg-border"
                />
              </DropdownMenuGroup>
            </template>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar
            orientation="vertical"
            class="flex touch-none select-none p-0.5 transition-colors hover:bg-muted"
          >
            <ScrollAreaThumb class="relative flex-1 rounded-full bg-border" />
          </ScrollAreaScrollbar>
        </ScrollAreaRoot>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import type { ModelInfo, ToolInfo } from '@/api/model'
import UiButton from '@/components/ui/UiButton.vue'
import { PROVIDER_NAME_MAPPING } from '@/constants'
import { useConfigsStore } from '@/stores/configs'
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  SwitchRoot,
  SwitchThumb,
} from 'radix-vue'
import { Check } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const configs = useConfigsStore()
const { textModel, textModels, selectedTools, allTools } = storeToRefs(configs)

type TabId = 'image' | 'video' | 'text'

const activeTab = ref<TabId>('image')
const dropdownOpen = ref(false)

const autoMode = ref(
  allTools.value.length > 0 && selectedTools.value.length === allTools.value.length
)

const tabs = computed(() => [
  { id: 'image' as const, label: t('chat.modelSelector.tabs.image') },
  { id: 'video' as const, label: t('chat.modelSelector.tabs.video') },
  { id: 'text' as const, label: t('chat.modelSelector.tabs.text') },
])

function groupModelsByProvider(models: ToolInfo[]) {
  const grouped: Record<string, ToolInfo[]> = {}
  models.forEach((model) => {
    if (!grouped[model.provider]) grouped[model.provider] = []
    grouped[model.provider].push(model)
  })
  return grouped
}

function groupLLMsByProvider(models: ModelInfo[]) {
  const grouped: Record<string, ModelInfo[]> = {}
  models.forEach((model) => {
    if (!grouped[model.provider]) grouped[model.provider] = []
    grouped[model.provider].push(model)
  })
  return grouped
}

function sortProviders<T>(grouped: Record<string, T[]>) {
  const sortedEntries = Object.entries(grouped).sort(([a], [b]) => {
    if (a === 'jaaz') return -1
    if (b === 'jaaz') return 1
    return a.localeCompare(b)
  })
  return Object.fromEntries(sortedEntries) as Record<string, T[]>
}

const groupedLLMs = computed(() =>
  sortProviders(groupLLMsByProvider(textModels.value ?? []))
)

const getToolsByType = (type: 'image' | 'video') => {
  const filtered = allTools.value.filter((tool) => tool.type === type)
  return groupModelsByProvider(filtered)
}

const getCurrentModels = computed(() => {
  if (activeTab.value === 'text') return groupedLLMs.value
  return getToolsByType(activeTab.value)
})

function getProviderDisplayInfo(provider: string) {
  const providerInfo = PROVIDER_NAME_MAPPING[provider]
  return {
    name: providerInfo?.name || provider,
    icon: providerInfo?.icon || '',
  }
}

function isModelSelected(modelKey: string) {
  if (activeTab.value === 'text') {
    return (
      !!textModel.value &&
      `${textModel.value.provider}:${textModel.value.model}` === modelKey
    )
  }
  return selectedTools.value.some((x) => `${x.provider}:${x.id}` === modelKey)
}

const currentModelEntries = computed(() => {
  const grouped = getCurrentModels.value
  const entries: {
    provider: string
    name: string
    icon: string
    models: { key: string; label: string; selected: boolean }[]
  }[] = []

  for (const [provider, rawModels] of Object.entries(grouped)) {
    const providerModels = rawModels as ModelInfo[] | ToolInfo[]
    const info = getProviderDisplayInfo(provider)
    const models = providerModels.map((m: ModelInfo | ToolInfo) => {
      const isText = activeTab.value === 'text'
      const key = isText
        ? `${(m as ModelInfo).provider}:${(m as ModelInfo).model}`
        : `${(m as ToolInfo).provider}:${(m as ToolInfo).id}`
      const label = isText
        ? (m as ModelInfo).model
        : (m as ToolInfo).display_name || (m as ToolInfo).id
      const prefix = !isText && (m as ToolInfo).type === 'video' ? '🎬 ' : ''
      return {
        key,
        label: `${prefix}${label}`,
        selected: isModelSelected(key),
      }
    })
    entries.push({
      provider,
      name: info.name,
      icon: info.icon,
      models,
    })
  }
  return entries
})

const hasAnyModels = computed(() => currentModelEntries.value.some((e) => e.models.length > 0))

function persistDisabled(fromSelected: ToolInfo[]) {
  localStorage.setItem(
    'disabled_tool_ids',
    JSON.stringify(allTools.value.filter((t) => !fromSelected.includes(t)).map((t) => t.id))
  )
}

function handleModelToggle(modelKey: string, checked: boolean) {
  if (activeTab.value === 'text') {
    const model = textModels.value?.find((m) => `${m.provider}:${m.model}` === modelKey)
    if (model) {
      configs.setTextModel(model)
      localStorage.setItem('text_model', modelKey)
    }
    return
  }

  const tool = allTools.value.find((m) => `${m.provider}:${m.id}` === modelKey)
  let newSelected: ToolInfo[] = []
  if (checked) {
    newSelected = tool ? [...selectedTools.value, tool] : [...selectedTools.value]
  } else {
    newSelected = selectedTools.value.filter((x) => `${x.provider}:${x.id}` !== modelKey)
  }
  configs.setSelectedTools(newSelected)
  persistDisabled(newSelected)
  autoMode.value = newSelected.length === allTools.value.length
}

function handleModelClick(modelKey: string) {
  if (activeTab.value === 'text') {
    const model = textModels.value?.find((m) => `${m.provider}:${m.model}` === modelKey)
    if (model) {
      configs.setTextModel(model)
      localStorage.setItem('text_model', modelKey)
    }
    return
  }

  if (autoMode.value) {
    autoMode.value = false
    const tool = allTools.value.find((m) => `${m.provider}:${m.id}` === modelKey)
    if (tool) {
      configs.setSelectedTools([tool])
      localStorage.setItem(
        'disabled_tool_ids',
        JSON.stringify(allTools.value.filter((t) => t.id !== tool.id).map((t) => t.id))
      )
    }
    return
  }

  const isSelected = selectedTools.value.some((t) => `${t.provider}:${t.id}` === modelKey)
  handleModelToggle(modelKey, !isSelected)
}

function handleAutoToggle(enabled: boolean) {
  if (activeTab.value === 'text') return

  if (enabled) {
    configs.setSelectedTools([...allTools.value])
    localStorage.setItem('disabled_tool_ids', JSON.stringify([]))
  } else {
    const imageTools = allTools.value.filter((tool) => tool.type === 'image')
    const videoTools = allTools.value.filter((tool) => tool.type === 'video')
    const firstImage = imageTools[0]
    const firstVideo = videoTools[0]
    const list: ToolInfo[] = []
    if (firstImage) list.push(firstImage)
    if (firstVideo) list.push(firstVideo)
    if (list.length) {
      configs.setSelectedTools(list)
      localStorage.setItem(
        'disabled_tool_ids',
        JSON.stringify(allTools.value.filter((t) => !list.includes(t)).map((t) => t.id))
      )
    }
  }
  autoMode.value = enabled
}
</script>
