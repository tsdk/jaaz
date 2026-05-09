<template>
  <div class="mx-auto mt-10 flex max-w-[1200px] select-none flex-col gap-4 px-10 pb-10">
    <span v-if="canvases?.length" class="text-2xl font-bold">
      {{ t('home.allProjects') }}
    </span>
    <div class="grid w-full grid-cols-1 gap-4 pb-10 sm:grid-cols-2 lg:grid-cols-4">
      <CanvasCard
        v-for="c in canvases"
        :key="c.id"
        :canvas="c"
        @open="onOpenCanvas"
        @deleted="refetch()"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import CanvasCard from '@/components/home/CanvasCard.vue'
import { listCanvases } from '@/api/canvas'
import { useQuery } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const isHome = computed(() => route.path === '/')

const { data: canvases, refetch } = useQuery({
  queryKey: ['canvases'],
  queryFn: listCanvases,
  enabled: isHome,
  refetchOnMount: 'always',
})

function onOpenCanvas(id: string) {
  void router.push(`/canvas/${id}`)
}
</script>
