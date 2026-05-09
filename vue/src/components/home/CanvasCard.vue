<template>
  <div
    class="group relative cursor-pointer rounded-xl border border-primary/20 transition-all duration-300 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md active:scale-[0.99]"
  >
    <UiButton
      variant="secondary"
      size="icon"
      type="button"
      class="absolute right-4 top-4 z-10 opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100"
      :aria-label="t('canvas.delete')"
      @click.stop="deleteOpen = true"
    >
      <Trash2 class="size-4" />
    </UiButton>

    <CanvasDeleteDialog v-model:open="deleteOpen" @confirm="handleDelete" />

    <div class="flex flex-col gap-2 p-3" @click="$emit('open', canvas.id)">
      <template v-if="canvas.thumbnail">
        <img
          :src="canvas.thumbnail"
          :alt="canvas.name"
          class="h-40 w-full rounded-lg object-cover"
        />
      </template>
      <div
        v-else
        class="flex h-40 w-full items-center justify-center rounded-lg bg-primary/10"
      >
        <Image class="size-10 opacity-10 text-primary" />
      </div>
      <div class="flex flex-col">
        <h3 class="text-lg font-bold leading-snug text-foreground">{{ canvas.name }}</h3>
        <p class="text-sm text-muted-foreground">{{ formatDate(canvas.created_at) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { deleteCanvas, type ListCanvasesResponse } from '@/api/canvas'
import CanvasDeleteDialog from '@/components/home/CanvasDeleteDialog.vue'
import UiButton from '@/components/ui/UiButton.vue'
import { formatDate } from '@/utils/formatDate'
import { Image, Trash2 } from 'lucide-vue-next'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

const props = defineProps<{
  canvas: ListCanvasesResponse
}>()

const emit = defineEmits<{
  open: [id: string]
  deleted: []
}>()

const { t } = useI18n()
const deleteOpen = ref(false)

async function handleDelete() {
  try {
    await deleteCanvas(props.canvas.id)
    toast.success(t('canvas.messages.canvasDeleted'))
    deleteOpen.value = false
    emit('deleted')
  } catch {
    toast.error(t('canvas.messages.failedToDelete'))
  }
}
</script>
