<template>
  <div
    class="relative flex min-h-0 flex-1 flex-col dark:bg-[#18181a]"
  >
    <header
      class="absolute left-0 right-0 top-0 z-10 flex items-center border-b border-border bg-background/85 px-2 py-2 backdrop-blur-md dark:border-[#2d2d2d] dark:bg-[#18181a]/95"
    >
      <div class="min-w-0 flex-1">
        <SessionSelector
          :session-list="sessionList"
          :session-id="sessionId"
          @select="onSelectSession"
          @new-chat="onNewChat"
        />
      </div>
    </header>

    <div
      ref="scrollRef"
      class="min-h-0 flex-1 overflow-y-auto px-4 pb-36 pt-16"
    >
      <template v-if="messages.length">
        <div
          v-for="(message, idx) in messages"
          :key="idx"
          class="mb-2 flex flex-col gap-4 text-sm"
        >
          <div
            v-if="message.role === 'user'"
            class="rounded-lg border border-border bg-background px-3 py-2 dark:border-[#2d2d2d]"
          >
            <MessageBits :message="message" />
          </div>
          <div
            v-else-if="message.role === 'assistant'"
            class="rounded-lg border border-border bg-card px-3 py-2 dark:border-[#2d2d2d]"
          >
            <div
              v-if="typeof message.content === 'string' && message.content"
              class="prose prose-sm max-w-none dark:prose-invert"
              v-html="mdHtml(message.content)"
            />
            <MessageBits v-else-if="Array.isArray(message.content)" :message="message" />
            <pre
              v-if="message.tool_calls?.length"
              class="mt-2 whitespace-pre-wrap text-xs opacity-80"
              >{{ toolCallsSummary(message) }}</pre
            >
          </div>
        </div>

        <div v-if="pending" class="mt-3 flex items-start gap-2 select-none">
          <Paintbrush
            v-if="pending === 'image'"
            class="size-4 shrink-0 text-primary/60"
          />
          <Loader2
            v-else
            class="size-4 shrink-0 animate-spin text-primary/60"
          />
          <span class="shiny-text text-sm text-primary/70">{{
            pendingLabel
          }}</span>
        </div>
      </template>

      <div
        v-else
        class="flex select-none flex-col items-start justify-start p-4 pt-16"
      >
        <span class="shiny-text text-3xl text-muted-foreground">{{
          t('chat.empty.greeting')
        }}</span>
        <span class="mt-2 shiny-text text-2xl text-muted-foreground">{{
          t('chat.empty.subtitle')
        }}</span>
      </div>
    </div>

    <div
      class="sticky bottom-0 z-[5] shrink-0 gap-2 border-border p-2 backdrop-blur-md dark:border-[#2d2d2d] dark:bg-[#18181a]/95"
    >
      <ChatTextarea
        :messages="messages"
        :pending="!!pending"
        @send="onSend"
        @cancel="onCancel"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { sendMessages } from '@/api/chat'
import { cancelChat } from '@/api/chat'
import { cancelMagicGenerate, sendMagicGenerate } from '@/api/magic'
import ChatTextarea from '@/components/chat/ChatTextarea.vue'
import SessionSelector from '@/components/chat/SessionSelector.vue'
import type { ToolInfo } from '@/api/model'
import type { ModelInfo } from '@/api/model'
import { DEFAULT_SYSTEM_PROMPT } from '@/constants'
import { eventBus } from '@/lib/event'
import type { TCanvasMagicGenerateEvent } from '@/lib/event'
import type { AssistantMessage, Message, Session } from '@/types/types'
import type { TEvents } from '@/lib/event'
import { useConfigsStore } from '@/stores/configs'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import { produce } from 'immer'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import { nanoid } from 'nanoid'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQueryClient } from '@tanstack/vue-query'
import { toast } from 'vue-sonner'
import { useI18n } from 'vue-i18n'
import { Loader2, Paintbrush } from 'lucide-vue-next'

import MessageBits from '@/components/chat/MessageBits.vue'

const md = new MarkdownIt({ breaks: true, linkify: true })

const props = defineProps<{
  canvasId: string
  sessionList: Session[]
  sessionId: string
}>()

const emit = defineEmits<{
  refreshCanvas: []
  updateSessions: [sessions: Session[]]
}>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const configs = useConfigsStore()
const auth = useAuthStore()
const { authStatus } = storeToRefs(auth)
const { initCanvas } = storeToRefs(configs)
const queryClient = useQueryClient()

const scrollRef = ref<HTMLElement | null>(null)
const messages = ref<Message[]>([])
const pending = ref<string | boolean>(initCanvas.value ? 'text' : false)
const mergedToolCallIds = ref<string[]>([])
const pendingToolConfirmations = ref<string[]>([])

const pendingLabel = computed(() => {
  const p = pending.value
  if (p === 'image') return t('chat.pending.generatingImage')
  if (p === 'tool') return t('chat.pending.usingTools')
  return t('chat.pending.thinking')
})

function mergeToolCallResult(src: Message[]): Message[] {
  mergedToolCallIds.value = []
  return src.map((message, index) => {
    if (message.role === 'assistant' && message.tool_calls) {
      for (const toolCall of message.tool_calls) {
        for (let i = index + 1; i < src.length; i++) {
          const nextMessage = src[i]
          if (
            nextMessage.role === 'tool' &&
            nextMessage.tool_call_id === toolCall.id
          ) {
            toolCall.result = nextMessage.content
            mergedToolCallIds.value.push(toolCall.id)
          }
        }
      }
    }
    return message
  })
}

async function loadHistory() {
  if (!props.sessionId) return
  const resp = await fetch(`/api/chat_session/${props.sessionId}`)
  const data = await resp.json()
  const msgs = data?.length ? data : []
  messages.value = mergeToolCallResult(msgs as Message[])
  if (msgs.length > 0) configs.setInitCanvas(false)
  await nextTick()
  scrollRef.value?.scrollTo({ top: scrollRef.value.scrollHeight })
}

watch(
  () => props.sessionId,
  () => loadHistory(),
  { immediate: true }
)

function mdHtml(text: string) {
  return DOMPurify.sanitize(md.render(text || ''))
}

function toolCallsSummary(m: AssistantMessage) {
  return JSON.stringify(m.tool_calls, null, 2)
}

function scrollBottom() {
  nextTick(() => {
    scrollRef.value?.scrollTo({
      top: scrollRef.value!.scrollHeight,
      behavior: 'smooth',
    })
  })
}

function handleDelta(data: TEvents['Socket::Session::Delta']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  pending.value = 'text'
  messages.value = produce(messages.value, (prev) => {
    const last = prev.at(-1)
    if (
      last?.role === 'assistant' &&
      last.content != null &&
      last.tool_calls == null
    ) {
      if (typeof last.content === 'string') {
        last.content += data.text
      } else if (
        Array.isArray(last.content) &&
        last.content.at(-1)?.type === 'text'
      ) {
        ;(last.content.at(-1) as { text: string }).text += data.text
      }
    } else {
      prev.push({ role: 'assistant', content: data.text })
    }
  })
  scrollBottom()
}

function handleToolCall(data: TEvents['Socket::Session::ToolCall']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  const exists = messages.value.some(
    (m) =>
      m.role === 'assistant' &&
      m.tool_calls?.some((t) => t.id === data.id)
  )
  if (exists) return
  pending.value = 'tool'
  messages.value = produce(messages.value, (prev) => {
    prev.push({
      role: 'assistant',
      content: '',
      tool_calls: [
        {
          type: 'function',
          function: { name: data.name, arguments: '' },
          id: data.id,
        },
      ],
    })
  })
}

function handleToolCallPendingConfirmation(
  data: TEvents['Socket::Session::ToolCallPendingConfirmation']
) {
  if (data.session_id && data.session_id !== props.sessionId) return
  const exists = messages.value.some(
    (m) =>
      m.role === 'assistant' &&
      m.tool_calls?.some((t) => t.id === data.id)
  )
  if (exists) return
  pending.value = 'tool'
  pendingToolConfirmations.value = [...pendingToolConfirmations.value, data.id]
  messages.value = produce(messages.value, (prev) => {
    prev.push({
      role: 'assistant',
      content: '',
      tool_calls: [
        {
          type: 'function',
          function: { name: data.name, arguments: data.arguments },
          id: data.id,
        },
      ],
    })
  })
}

function handleToolCallConfirmed(data: TEvents['Socket::Session::ToolCallConfirmed']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  pendingToolConfirmations.value = pendingToolConfirmations.value.filter(
    (id) => id !== data.id
  )
}

function handleToolCallCancelled(data: TEvents['Socket::Session::ToolCallCancelled']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  pendingToolConfirmations.value = pendingToolConfirmations.value.filter(
    (id) => id !== data.id
  )
  messages.value = produce(messages.value, (prev) => {
    prev.forEach((m) => {
      if (m.role === 'assistant' && m.tool_calls) {
        m.tool_calls.forEach((tc) => {
          if (tc.id === data.id) tc.result = '工具调用已取消'
        })
      }
    })
  })
}

function handleToolCallArguments(data: TEvents['Socket::Session::ToolCallArguments']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  if (pendingToolConfirmations.value.includes(data.id)) return
  messages.value = produce(messages.value, (prev) => {
    const msg = prev.find(
      (m) =>
        m.role === 'assistant' &&
        m.tool_calls?.some((t) => t.id === data.id)
    ) as AssistantMessage | undefined
    const tc = msg?.tool_calls?.find((t) => t.id === data.id)
    if (tc) tc.function.arguments += data.text
  })
  scrollBottom()
}

function handleToolCallResult(data: TEvents['Socket::Session::ToolCallResult']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  messages.value = produce(messages.value, (prev) => {
    prev.forEach((m) => {
      if (m.role === 'assistant' && m.tool_calls) {
        m.tool_calls.forEach((t) => {
          if (t.id === data.id) t.result = data.message.content
        })
      }
    })
  })
}

function handleImageGenerated(data: TEvents['Socket::Session::ImageGenerated']) {
  if (
    data.canvas_id &&
    data.canvas_id !== props.canvasId &&
    data.session_id !== props.sessionId
  ) {
    return
  }
  pending.value = 'image'
  emit('refreshCanvas')
}

function handleAllMessages(data: TEvents['Socket::Session::AllMessages']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  messages.value = mergeToolCallResult(data.messages)
  scrollBottom()
}

function handleDone(data: TEvents['Socket::Session::Done']) {
  if (data.session_id && data.session_id !== props.sessionId) return
  pending.value = false
  scrollBottom()
  if (authStatus.value.is_logged_in) {
    queryClient.invalidateQueries({ queryKey: ['balance'] })
  }
}

function handleError(data: TEvents['Socket::Session::Error']) {
  pending.value = false
  toast.error(`Error: ${data.error}`)
}

function handleInfo(data: TEvents['Socket::Session::Info']) {
  toast.info(data.info)
}

async function handleMagicGenerate(data: TCanvasMagicGenerateEvent) {
  if (!authStatus.value.is_logged_in) {
    configs.setShowLoginDialog(true)
    return
  }
  pending.value = 'text'
  const magicMessage: Message = {
    role: 'user',
    content: [
      {
        type: 'text',
        text: '✨ Magic Magic! Wait about 1~2 minutes please...',
      },
      {
        type: 'image_url',
        image_url: { url: data.base64 },
      },
    ],
  }
  const newMessages = [...messages.value, magicMessage]
  messages.value = newMessages
  scrollBottom()
  try {
    await sendMagicGenerate({
      sessionId: props.sessionId,
      canvasId: props.canvasId,
      newMessages,
      systemPrompt: localStorage.getItem('system_prompt') || DEFAULT_SYSTEM_PROMPT,
    })
    scrollBottom()
  } catch {
    pending.value = false
  }
}

const handlers: [keyof TEvents, (p: never) => void][] = [
  ['Socket::Session::Delta', handleDelta as (p: never) => void],
  ['Socket::Session::ToolCall', handleToolCall as (p: never) => void],
  [
    'Socket::Session::ToolCallPendingConfirmation',
    handleToolCallPendingConfirmation as (p: never) => void,
  ],
  ['Socket::Session::ToolCallConfirmed', handleToolCallConfirmed as (p: never) => void],
  ['Socket::Session::ToolCallCancelled', handleToolCallCancelled as (p: never) => void],
  ['Socket::Session::ToolCallArguments', handleToolCallArguments as (p: never) => void],
  ['Socket::Session::ToolCallResult', handleToolCallResult as (p: never) => void],
  ['Socket::Session::ImageGenerated', handleImageGenerated as (p: never) => void],
  ['Socket::Session::AllMessages', handleAllMessages as (p: never) => void],
  ['Socket::Session::Done', handleDone as (p: never) => void],
  ['Socket::Session::Error', handleError as (p: never) => void],
  ['Socket::Session::Info', handleInfo as (p: never) => void],
]

onMounted(() => {
  for (const [ev, fn] of handlers) {
    eventBus.on(ev, fn as (payload: unknown) => void)
  }
  eventBus.on('Canvas::MagicGenerate', handleMagicGenerate as (payload: unknown) => void)
})

onUnmounted(() => {
  for (const [ev, fn] of handlers) {
    eventBus.off(ev, fn as (payload: unknown) => void)
  }
  eventBus.off('Canvas::MagicGenerate', handleMagicGenerate as (payload: unknown) => void)
})

async function onSend(payload: {
  messages: Message[]
  textModel: ModelInfo
  toolList: ToolInfo[]
}) {
  pending.value = 'text'
  messages.value = payload.messages
  await sendMessages({
    sessionId: props.sessionId,
    canvasId: props.canvasId,
    newMessages: payload.messages,
    textModel: payload.textModel,
    toolList: payload.toolList,
    systemPrompt: localStorage.getItem('system_prompt') || DEFAULT_SYSTEM_PROMPT,
  })
  const q = route.query.sessionId
  if (q !== props.sessionId) {
    await router.replace({
      path: `/canvas/${props.canvasId}`,
      query: { ...route.query, sessionId: props.sessionId },
    })
  }
  scrollBottom()
}

async function onCancel() {
  pending.value = false
  await Promise.all([
    cancelChat(props.sessionId),
    cancelMagicGenerate(props.sessionId),
  ])
}

function onSelectSession(id: string) {
  router.replace({
    path: `/canvas/${props.canvasId}`,
    query: { ...route.query, sessionId: id },
  })
}

function onNewChat() {
  const s: Session = {
    id: nanoid(),
    title: t('chat.newChat'),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    model: props.sessionList[0]?.model || 'gpt-4o',
    provider: props.sessionList[0]?.provider || 'openai',
  }
  emit('updateSessions', [...props.sessionList, s])
  router.replace({
    path: `/canvas/${props.canvasId}`,
    query: { ...route.query, sessionId: s.id },
  })
}
</script>
