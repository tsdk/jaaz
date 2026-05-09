<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[100] bg-black/80" />
      <DialogContent
        class="fixed inset-0 z-[100] flex flex-col w-screen max-w-none h-[100dvh] max-h-[100dvh] rounded-none border-0 bg-background p-0 shadow-none overflow-hidden"
      >
        <DialogTitle class="sr-only">{{ t('settings.title') }}</DialogTitle>

        <header
          class="flex items-center justify-between shrink-0 px-4 py-3 border-b border-border"
        >
          <h2 class="text-lg font-semibold">{{ t('settings.title') }}</h2>
          <button
            type="button"
            class="rounded-md p-2 hover:bg-accent"
            :aria-label="t('settings.close')"
            @click="open = false"
          >
            <X class="size-5" />
          </button>
        </header>

        <TabsRoot v-model="tab" default-value="providers" class="flex flex-col flex-1 min-h-0">
          <TabsList
            class="flex shrink-0 gap-1 border-b border-border px-4 pt-2 bg-muted/30"
          >
            <TabsTrigger
              value="providers"
              class="px-4 py-2 text-sm font-medium rounded-t-md data-[state=active]:bg-background data-[state=active]:border data-[state=active]:border-b-0 data-[state=active]:border-border"
            >
              {{ t('settings.provider.title') }}
            </TabsTrigger>
            <TabsTrigger
              value="proxy"
              class="px-4 py-2 text-sm font-medium rounded-t-md data-[state=active]:bg-background data-[state=active]:border data-[state=active]:border-b-0 data-[state=active]:border-border"
            >
              {{ t('settings.proxy.title') }}
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="providers"
            class="flex-1 min-h-0 overflow-y-auto outline-none data-[state=inactive]:hidden"
          >
            <SettingsProvidersPanel />
          </TabsContent>
          <TabsContent
            value="proxy"
            class="flex-1 min-h-0 overflow-y-auto outline-none data-[state=inactive]:hidden"
          >
            <SettingsProxyPanel />
          </TabsContent>
        </TabsRoot>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import SettingsProvidersPanel from '@/components/settings/SettingsProvidersPanel.vue'
import SettingsProxyPanel from '@/components/settings/SettingsProxyPanel.vue'
import { useConfigsStore } from '@/stores/configs'
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from 'radix-vue'
import { X } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const configs = useConfigsStore()
const { showSettingsDialog } = storeToRefs(configs)

const open = computed({
  get: () => showSettingsDialog.value,
  set: (v: boolean) => configs.setShowSettingsDialog(v),
})

const tab = ref<'providers' | 'proxy'>('providers')
</script>
