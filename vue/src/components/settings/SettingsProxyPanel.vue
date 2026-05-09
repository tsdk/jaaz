<template>
  <div class="flex flex-col p-4 pb-28 w-full max-w-3xl mx-auto">
    <div v-if="loading" class="flex justify-center items-center h-32">
      <div
        class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-muted-foreground"
      />
    </div>

    <template v-else>
      <div class="flex items-center gap-2 mb-4">
        <Network class="h-5 w-5" />
        <h3 class="text-lg font-semibold">{{ t('settings.proxy.title') }}</h3>
      </div>

      <p v-if="errorMessage" class="text-destructive text-sm mb-4">
        {{ errorMessage }}
      </p>

      <div class="space-y-4">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <label class="text-sm font-medium">{{ t('settings.proxy.mode') }}</label>
          <select
            v-model="mode"
            class="h-9 rounded-md border border-input bg-background px-3 text-sm min-w-[12rem]"
          >
            <option value="no_proxy">{{ t('settings.proxy.modes.no_proxy') }}</option>
            <option value="system">{{ t('settings.proxy.modes.system') }}</option>
            <option value="custom">{{ t('settings.proxy.modes.custom') }}</option>
          </select>
        </div>

        <div v-if="mode === 'custom'" class="space-y-1">
          <label class="text-sm font-medium" for="proxy-url">{{
            t('settings.proxy.url')
          }}</label>
          <input
            id="proxy-url"
            v-model="customUrl"
            type="text"
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            :placeholder="t('settings.proxy.urlPlaceholder')"
          />
        </div>
      </div>

      <div
        class="fixed bottom-0 left-0 right-0 p-3 border-t border-border bg-background/95 backdrop-blur flex justify-center z-10"
      >
        <UiButton class="min-w-[200px]" :disabled="saving" @click="handleSave">
          <Save class="size-4 mr-2" />
          {{ t('settings.saveSettings') }}
        </UiButton>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import { getProxySettings, updateProxySettings } from '@/api/settings'
import { Network, Save } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

type ProxyMode = 'no_proxy' | 'system' | 'custom'

const { t } = useI18n()

const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const mode = ref<ProxyMode>('system')
const customUrl = ref('')

onMounted(async () => {
  try {
    const settings = await getProxySettings()
    const proxyValue = (settings.proxy as string) || 'system'
    if (proxyValue === 'no_proxy') {
      mode.value = 'no_proxy'
      customUrl.value = ''
    } else if (proxyValue === 'system') {
      mode.value = 'system'
      customUrl.value = ''
    } else {
      mode.value = 'custom'
      customUrl.value = proxyValue
    }
  } catch (e) {
    console.error(e)
    errorMessage.value =
      e instanceof Error ? e.message : t('settings.messages.failedToLoad')
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  saving.value = true
  errorMessage.value = ''
  try {
    let proxyValue: string
    switch (mode.value) {
      case 'no_proxy':
        proxyValue = 'no_proxy'
        break
      case 'system':
        proxyValue = 'system'
        break
      case 'custom':
        proxyValue = customUrl.value.trim()
        if (
          proxyValue &&
          !/^(https?|socks[45]):\/\/.+/.test(proxyValue)
        ) {
          errorMessage.value =
            'Invalid proxy URL (use http://, https://, socks4:// or socks5://)'
          toast.error(errorMessage.value)
          saving.value = false
          return
        }
        break
      default:
        proxyValue = 'system'
    }

    const result = await updateProxySettings({ proxy: proxyValue })
    if (result.status === 'success') {
      toast.success(result.message || t('settings.messages.settingsSaved'))
      setTimeout(() => {
        toast.info(t('settings.messages.restartRequired'), { duration: 5000 })
      }, 800)
    } else {
      throw new Error(result.message || 'save failed')
    }
  } catch (e) {
    console.error(e)
    errorMessage.value =
      e instanceof Error ? e.message : t('settings.messages.failedToSave')
    toast.error(errorMessage.value)
  } finally {
    saving.value = false
  }
}
</script>
