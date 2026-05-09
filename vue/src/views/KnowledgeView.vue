<template>
  <div class="flex flex-col h-screen w-screen overflow-hidden">
    <TopMenu />
    <div class="flex-1 overflow-y-auto p-6 max-w-5xl mx-auto w-full space-y-4">
      <div class="flex gap-2 items-center">
        <input
          v-model="searchTerm"
          type="search"
          placeholder="Search…"
          class="flex-1 h-9 rounded-md border border-input bg-background px-3 text-sm"
          @keyup.enter="fetchPage"
        />
        <button type="button" class="h-9 px-3 rounded-md border text-sm" @click="fetchPage">
          搜索
        </button>
      </div>

      <div v-if="loading" class="text-sm text-muted-foreground">{{ t('common.messages.loading') }}</div>

      <div v-else class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="k in items"
          :key="k.id"
          class="rounded-lg border border-border p-4 bg-card text-sm"
        >
          <h3 class="font-medium mb-1">{{ k.name || k.id }}</h3>
          <p class="text-muted-foreground line-clamp-3 text-xs">{{ k.description || '' }}</p>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import TopMenu from '@/components/layout/TopMenu.vue'
import { getKnowledgeList, type KnowledgeBase } from '@/api/knowledge'
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const loading = ref(false)
const searchTerm = ref('')
const items = ref<KnowledgeBase[]>([])

async function fetchPage() {
  loading.value = true
  try {
    const res = await getKnowledgeList({
      pageNumber: 1,
      pageSize: 24,
      search: searchTerm.value.trim() || undefined,
    })
    items.value = res.data?.list ?? []
  } finally {
    loading.value = false
  }
}

onMounted(fetchPage)
</script>
