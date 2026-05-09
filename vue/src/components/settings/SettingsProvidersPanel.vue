<template>
  <div class="flex flex-col p-4 pb-28 w-full max-w-3xl mx-auto">
    <div v-if="loading" class="flex justify-center items-center h-32">
      <div
        class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-muted-foreground"
      />
    </div>

    <template v-else>
      <p v-if="errorMessage" class="text-destructive text-sm mb-4 text-center">
        {{ errorMessage }}
      </p>

      <div
        v-for="key in providerKeys"
        :key="key"
        class="rounded-lg border border-border p-4 mb-4 space-y-3 bg-card"
      >
        <div class="flex items-center gap-2">
          <img
            :src="providerMeta(key).icon"
            :alt="providerMeta(key).name"
            class="w-10 h-10 rounded-full"
          />
          <h3 class="font-bold text-lg">{{ providerMeta(key).name }}</h3>
          <span v-if="draft[key]?.is_custom" class="text-xs text-muted-foreground">
            {{ t('settings.provider.customProvider') }}
          </span>
        </div>

        <div class="space-y-1">
          <label class="text-sm font-medium" :for="`${key}-url`">{{
            t('settings.provider.apiUrl')
          }}</label>
          <input
            :id="`${key}-url`"
            v-model="draft[key]!.url"
            type="text"
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            :placeholder="t('settings.provider.apiUrlPlaceholder')"
          />
        </div>

        <div class="space-y-1">
          <label class="text-sm font-medium" :for="`${key}-key`">{{
            t('settings.provider.apiKey')
          }}</label>
          <input
            :id="`${key}-key`"
            v-model="draft[key]!.api_key"
            type="password"
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            :placeholder="t('settings.provider.apiKeyPlaceholder')"
          />
        </div>

        <div v-if="showMaxTokens(key)" class="space-y-1">
          <label class="text-sm font-medium" :for="`${key}-mt`">{{
            t('settings.provider.maxTokens')
          }}</label>
          <input
            :id="`${key}-mt`"
            :value="draft[key]?.max_tokens ?? ''"
            type="number"
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            :placeholder="t('settings.provider.maxTokensPlaceholder')"
            @input="onMaxTokens(key, ($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <div
        class="fixed bottom-0 left-0 right-0 p-3 border-t border-border bg-background/95 backdrop-blur flex justify-center z-10"
      >
        <UiButton size="default" class="min-w-[200px]" :disabled="saving" @click="handleSave">
          {{ t('settings.saveSettings') }}
        </UiButton>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import { getConfig, updateConfig } from '@/api/config'
import { PROVIDER_NAME_MAPPING } from '@/constants'
import type { LLMConfig } from '@/types/types'
import { useQueryClient } from '@tanstack/vue-query'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

const { t } = useI18n()
const queryClient = useQueryClient()

const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const draft = ref<Record<string, LLMConfig>>({})

const providerKeys = computed(() => Object.keys(draft.value))

function providerMeta(key: string) {
  return (
    PROVIDER_NAME_MAPPING[key] || {
      name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
      icon: 'https://openai.com/favicon.ico',
    }
  )
}

function showMaxTokens(key: string) {
  return key !== 'replicate' && key !== 'huggingface'
}

function onMaxTokens(key: string, raw: string) {
  const n = raw === '' ? undefined : parseInt(raw, 10)
  if (!draft.value[key]) return
  draft.value[key] = {
    ...draft.value[key]!,
    max_tokens: Number.isFinite(n) ? n : undefined,
  }
}

onMounted(async () => {
  try {
    const c = await getConfig()
    draft.value = JSON.parse(JSON.stringify(c)) as Record<string, LLMConfig>
  } catch (e) {
    console.error(e)
    errorMessage.value = t('settings.messages.failedToLoad')
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  saving.value = true
  errorMessage.value = ''
  try {
    const result = await updateConfig(draft.value)
    if (result.status === 'success') {
      toast.success(result.message || t('settings.messages.settingsSaved'))
      await queryClient.invalidateQueries({ queryKey: ['list_models_2'] })
    } else {
      throw new Error(result.message)
    }
  } catch (e) {
    console.error(e)
    errorMessage.value = t('settings.messages.failedToSave')
    toast.error(t('settings.messages.failedToSave'))
  } finally {
    saving.value = false
  }
}
</script>
