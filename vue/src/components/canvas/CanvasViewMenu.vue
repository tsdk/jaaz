<template>
  <div
    class="pointer-events-auto absolute right-2 top-2 z-20 flex select-none items-center gap-1 rounded-lg p-1 text-primary/70 transition-all duration-300 hover:bg-primary-foreground/55 hover:text-primary hover:backdrop-blur-lg"
  >
    <UiButton
      variant="ghost"
      size="icon"
      type="button"
      class="size-8"
      @click="zoomBy(-10)"
    >
      <Minus class="size-4" />
    </UiButton>

    <DropdownMenuRoot>
      <DropdownMenuTrigger as-child>
        <button
          type="button"
          class="w-10 cursor-pointer select-none text-center text-sm hover:text-primary"
        >
          {{ currentZoom }}%
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent
          align="end"
          side="bottom"
          :side-offset="8"
          class="z-[100] min-w-[10rem] rounded-lg border border-border bg-popover p-1 shadow-md"
        >
          <DropdownMenuItem
            v-for="z in presetZooms"
            :key="z"
            class="cursor-pointer rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted"
            @select.prevent="setZoom(z)"
          >
            {{ z }}%
          </DropdownMenuItem>
          <DropdownMenuSeparator class="-mx-1 my-1 h-px bg-border" />
          <DropdownMenuItem
            class="cursor-pointer rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted"
            @select.prevent="zoomFit"
          >
            {{ t('canvas.tool.zoomFit') }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>

    <UiButton
      variant="ghost"
      size="icon"
      type="button"
      class="size-8"
      @click="zoomBy(10)"
    >
      <Plus class="size-4" />
    </UiButton>
  </div>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import type { AppState, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'radix-vue'
import { Minus, Plus } from 'lucide-vue-next'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  api: ExcalidrawImperativeAPI
}>()

const { t } = useI18n()

const currentZoom = ref(100)
const presetZooms = [10, 50, 100, 150, 200]

watch(
  () => props.api,
  (api, _prev, onCleanup) => {
    if (!api) return
    const sync = (_elements: unknown, appState: AppState) => {
      currentZoom.value = Number((appState.zoom.value * 100).toFixed(0))
    }
    sync([], api.getAppState())
    const unsub = api.onChange(sync)
    onCleanup(() => unsub())
  },
  { immediate: true }
)

function setZoom(zoomPercent: number) {
  props.api?.updateScene({
    appState: {
      zoom: {
        value: (zoomPercent / 100) as AppState['zoom']['value'],
      },
    },
  })
}

function zoomBy(delta: number) {
  setZoom(currentZoom.value + delta)
}

function zoomFit() {
  props.api?.scrollToContent(undefined, {
    fitToContent: true,
    animate: true,
  })
}
</script>
