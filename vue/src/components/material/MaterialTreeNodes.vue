<template>
  <div class="select-none">
    <template v-for="item in sorted" :key="item.path">
      <template v-if="item.is_directory">
        <div>
          <button
            type="button"
            class="flex w-full items-center gap-1 rounded-md py-1.5 pr-2 text-left text-sm transition-colors hover:bg-muted/80"
            :class="folderRowClass(item.path)"
            :style="{ paddingLeft: `${10 + depth * 14}px` }"
            @click="emit('activate-folder', item)"
          >
            <span class="flex size-6 shrink-0 items-center justify-center text-muted-foreground">
              <ChevronRight
                class="size-4 transition-transform"
                :class="{ 'rotate-90': expandedSet.has(item.path) }"
              />
            </span>
            <Folder class="size-4 shrink-0 text-amber-600/90" />
            <span class="min-w-0 flex-1 truncate">{{ item.name }}</span>
          </button>
          <TreeBranch
            v-if="expandedSet.has(item.path) && childMap.has(item.path)"
            :depth="depth + 1"
            :items="childMap.get(item.path) ?? []"
            :expanded-set="expandedSet"
            :child-map="childMap"
            :selected-folder-path="selectedFolderPath"
            :selected-file-path="selectedFilePath"
            @activate-folder="$emit('activate-folder', $event)"
            @select-file="$emit('select-file', $event)"
          />
        </div>
      </template>
      <button
        v-else
        type="button"
        class="flex w-full items-center gap-2 py-1.5 pr-2 text-left text-sm transition-colors hover:bg-muted/80"
        :class="fileRowClass(item.path)"
        :style="{ paddingLeft: `${24 + depth * 14}px` }"
        @click="emit('select-file', item)"
      >
        <File class="size-3.5 shrink-0 text-muted-foreground" />
        <span class="min-w-0 flex-1 truncate">{{ item.name }}</span>
        <span v-if="item.size != null" class="shrink-0 text-xs text-muted-foreground">{{
          formatBytes(item.size)
        }}</span>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import TreeBranch from '@/components/material/MaterialTreeNodes.vue'
import { formatBytes } from '@/lib/formatFile'
import { ChevronRight, File, Folder } from 'lucide-vue-next'
import { computed } from 'vue'

export type FsItem = {
  name: string
  path: string
  type: string
  size?: number
  mtime?: number
  is_directory: boolean
  is_media: boolean
}

const props = defineProps<{
  depth: number
  items: FsItem[]
  expandedSet: Set<string>
  childMap: Map<string, FsItem[]>
  selectedFolderPath: string
  selectedFilePath: string | null
}>()

const emit = defineEmits<{
  'activate-folder': [item: FsItem]
  'select-file': [item: FsItem]
}>()

const sorted = computed(() => {
  const list = [...props.items]
  list.sort((a, b) => {
    if (a.is_directory !== b.is_directory) return a.is_directory ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  })
  return list
})

function folderRowClass(path: string) {
  return path === props.selectedFolderPath
    ? 'bg-blue-50 dark:bg-blue-950/40 border-l-[3px] border-blue-600 pl-[calc(0.25rem-3px)]'
    : 'border-l-[3px] border-transparent'
}

function fileRowClass(path: string) {
  return path === props.selectedFilePath
    ? 'bg-blue-50 dark:bg-blue-950/40 border-l-[3px] border-blue-600'
    : 'border-l-[3px] border-transparent'
}
</script>
