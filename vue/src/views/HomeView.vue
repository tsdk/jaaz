<template>
  <div class="flex flex-col h-screen">
    <div class="h-full overflow-y-auto">
      <TopMenu />
      <div
        class="relative flex flex-col items-center justify-center h-fit min-h-[calc(100vh-460px)] pt-[60px] select-none"
      >
        <h1 class="text-5xl font-bold mb-2 mt-8 text-center">{{ t('home.title') }}</h1>
        <p class="text-xl text-muted-foreground mb-8 text-center">{{ t('home.subtitle') }}</p>

        <ChatTextarea
          class="w-full max-w-xl"
          :messages="[]"
          :pending="createPending"
          @send="onSend"
        />
      </div>

      <CanvasListSection />
    </div>
  </div>
</template>

<script setup lang="ts">
import ChatTextarea from '@/components/chat/ChatTextarea.vue'
import TopMenu from '@/components/layout/TopMenu.vue'
import CanvasListSection from '@/components/home/CanvasListSection.vue'
import { createCanvas } from '@/api/canvas'
import { DEFAULT_SYSTEM_PROMPT } from '@/constants'
import type { Message } from '@/types/types'
import { useConfigsStore } from '@/stores/configs'
import { nanoid } from 'nanoid'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import type { ToolInfo } from '@/api/model'
import type { ModelInfo } from '@/api/model'

const { t } = useI18n()
const router = useRouter()
const configs = useConfigsStore()

const createPending = ref(false)

async function onSend(payload: {
  messages: Message[]
  textModel: ModelInfo
  toolList: ToolInfo[]
}) {
  createPending.value = true
  try {
    configs.setInitCanvas(true)
    const session_id = nanoid()
    const res = await createCanvas({
      name: t('home.newCanvas'),
      canvas_id: nanoid(),
      messages: payload.messages,
      session_id,
      text_model: payload.textModel,
      tool_list: payload.toolList,
      system_prompt: localStorage.getItem('system_prompt') || DEFAULT_SYSTEM_PROMPT,
    })
    await router.push({
      path: `/canvas/${res.id}`,
      query: { sessionId: session_id },
    })
  } catch (e: unknown) {
    toast.error(t('common.messages.error'), {
      description: e instanceof Error ? e.message : String(e),
    })
  } finally {
    createPending.value = false
  }
}
</script>
