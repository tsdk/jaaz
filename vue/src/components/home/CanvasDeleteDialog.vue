<template>
  <DialogRoot :open="open" @update:open="$emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[60] bg-black/50" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-[61] w-[min(100%-2rem,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-background p-6 shadow-lg focus:outline-none"
      >
        <DialogTitle class="text-lg font-semibold text-foreground">
          {{ t('canvas.deleteDialog.title') }}
        </DialogTitle>
        <DialogDescription class="mt-2 text-sm text-muted-foreground">
          {{ t('canvas.deleteDialog.description') }}
        </DialogDescription>
        <div class="mt-6 flex justify-end gap-2">
          <UiButton variant="outline" type="button" @click="$emit('update:open', false)">
            {{ t('canvas.deleteDialog.cancel') }}
          </UiButton>
          <UiButton
            type="button"
            class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            @click="$emit('confirm')"
          >
            {{ t('canvas.deleteDialog.delete') }}
          </UiButton>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'radix-vue'
import { useI18n } from 'vue-i18n'

defineProps<{
  open: boolean
}>()

defineEmits<{
  'update:open': [value: boolean]
  confirm: []
}>()

const { t } = useI18n()
</script>
