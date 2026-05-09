<template>
  <div
    class="flex flex-col h-screen w-screen bg-background text-foreground dark:bg-[#121212]"
  >
    <CanvasHeader
      class="dark:bg-[#121212] dark:border-[#2d2d2d]"
      :canvas-name="canvasName"
      @update:canvas-name="canvasName = $event"
      @save-name="saveName"
    />
    <div class="flex-1 min-h-0">
      <Splitpanes
        class="canvas-view-split default-theme h-full min-h-0 bg-background dark:bg-[#121212] text-foreground"
      >
        <Pane :size="72" :min-size="35">
          <div class="relative h-full w-full bg-background dark:bg-[#121212]">
            <div
              v-if="loading"
              class="absolute inset-0 z-10 flex items-center justify-center bg-background/60 dark:bg-[#121212]/70"
            >
              <span class="text-muted-foreground text-sm">Loading…</span>
            </div>
            <CanvasBoard
              v-if="canvasSnapshot"
              :canvas-id="id"
              :snapshot="canvasSnapshot"
              :version="fetchVersion"
            />
          </div>
        </Pane>
        <Pane :size="28" :min-size="18">
          <div
            class="flex h-full min-h-0 flex-col bg-accent/50 dark:bg-[#18181a]"
          >
            <ChatPanel
              :canvas-id="id"
              :session-list="sessionList"
              :session-id="activeSessionId"
              @refresh-canvas="reloadCanvas"
              @update-sessions="sessionList = $event"
            />
          </div>
        </Pane>
      </Splitpanes>
    </div>
  </div>
</template>

<script setup lang="ts">
import CanvasBoard from '@/components/canvas/CanvasBoard.vue'
import CanvasHeader from '@/components/canvas/CanvasHeader.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'
import { getCanvas, renameCanvas } from '@/api/canvas'
import type { CanvasData } from '@/types/types'
import type { Session } from '@/types/types'
import { eventBus } from '@/lib/event'
import { Pane, Splitpanes } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{
  id: string
  sessionId: string
}>()

const route = useRoute()

const loading = ref(true)
const canvasName = ref('')
const sessionList = ref<Session[]>([])
const canvasSnapshot = ref<CanvasData | null>(null)
const fetchVersion = ref(0)

const activeSessionId = computed(
  () =>
    (route.query.sessionId as string) ||
    props.sessionId ||
    sessionList.value[0]?.id ||
    ''
)

async function reloadCanvas() {
  loading.value = true
  try {
    const d = await getCanvas(props.id)
    canvasName.value = d.name
    sessionList.value = d.sessions
    canvasSnapshot.value = d.data
    fetchVersion.value++
  } finally {
    loading.value = false
  }
}

async function saveName() {
  await renameCanvas(props.id, canvasName.value)
}

watch(
  () => props.id,
  () => reloadCanvas(),
  { immediate: true }
)

let offImage: (() => void) | undefined

onMounted(() => {
  const handler = () => reloadCanvas()
  eventBus.on('Socket::Session::ImageGenerated', handler)
  offImage = () => eventBus.off('Socket::Session::ImageGenerated', handler)
})

onUnmounted(() => {
  offImage?.()
})
</script>
