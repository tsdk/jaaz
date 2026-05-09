<template>
  <Splitpanes class="default-theme h-full min-h-0 bg-background text-sm">
    <Pane min-size="14" size="22" max-size="45">
      <aside class="flex h-full min-h-0 flex-col border-r border-border bg-muted/15">
        <div class="border-b border-border p-3">
          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-sm transition-opacity hover:opacity-90"
            :class="
              isMyAssetsFolder
                ? 'bg-primary text-primary-foreground'
                : 'bg-[#1a1a1a] text-white'
            "
            @click="goMyAssets"
          >
            <Star class="size-4 fill-amber-400 text-amber-400" />
            {{ t('canvas.myAssets') }}
          </button>
        </div>

        <div
          class="flex items-center gap-2 border-b border-border bg-muted/40 px-2 py-2 text-xs text-muted-foreground"
        >
          <Folder class="size-4 shrink-0 text-muted-foreground" />
          <span class="min-w-0 flex-1 truncate font-mono" :title="homePath">{{ shortHomePath }}</span>
          <button
            type="button"
            class="rounded p-1 hover:bg-muted"
            :aria-label="t('common.buttons.retry')"
            @click="refreshSidebar"
          >
            <RefreshCw class="size-4" :class="{ 'animate-spin': loadingRoot }" />
          </button>
        </div>

        <div class="border-b border-border p-2">
          <div class="relative">
            <Search
              class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              v-model="searchTerm"
              type="search"
              :placeholder="t('canvas.searchFiles')"
              class="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none ring-primary focus:ring-2"
            />
          </div>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto px-1 py-2">
          <div v-if="loadingRoot" class="px-3 py-8 text-center text-muted-foreground">
            {{ t('common.messages.loading') }}
          </div>
          <MaterialTreeNodes
            v-else
            :depth="0"
            :items="filteredRootItems"
            :expanded-set="expandedFolders"
            :child-map="childrenCache"
            :selected-folder-path="selectedFolderPath"
            :selected-file-path="selectedFilePath"
            :search-term="searchTerm"
            @activate-folder="onActivateFolder"
            @select-file="onSelectTreeFile"
          />
        </div>
      </aside>
    </Pane>

    <Pane min-size="40">
      <main class="relative flex h-full min-h-0 flex-1 flex-col bg-background">
        <header class="shrink-0 border-b border-border px-4 py-4 md:px-8" @click.stop>
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-start gap-2">
                <h1 class="text-xl font-bold tracking-tight md:text-2xl">
                  {{ folderTitle }}
                </h1>
                <button
                  type="button"
                  class="mt-1 shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  :aria-label="t('canvas.openInExplorer')"
                  @click.stop="openCurrentInExplorer"
                >
                  <ExternalLink class="size-5" />
                </button>
              </div>
              <p class="mt-1 text-sm text-muted-foreground">
                {{ filteredMediaFiles.length }} {{ t('canvas.mediaFiles') }}
              </p>
            </div>
            <div v-if="selectedFolderPath" class="flex shrink-0 items-center gap-1 rounded-lg border border-border p-1">
              <button
                type="button"
                class="rounded-md p-2 transition-colors"
                :class="
                  viewMode === 'grid'
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400'
                    : 'hover:bg-muted'
                "
                :aria-label="'Grid'"
                @click.stop="viewMode = 'grid'"
              >
                <Grid class="size-4" />
              </button>
              <button
                type="button"
                class="rounded-md p-2 transition-colors"
                :class="
                  viewMode === 'list'
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400'
                    : 'hover:bg-muted'
                "
                :aria-label="'List'"
                @click.stop="viewMode = 'list'"
              >
                <List class="size-4" />
              </button>
            </div>
          </div>
        </header>

        <div
          class="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4 md:px-8"
          @click.self="clearGridSelection"
        >
          <div v-if="loadingMedia" class="flex h-40 items-center justify-center text-muted-foreground">
            {{ t('common.messages.loading') }}
          </div>
          <div
            v-else-if="!selectedFolderPath"
            class="flex flex-col items-center justify-center py-24 text-center text-muted-foreground"
          >
            <Folder class="mx-auto mb-4 size-20 opacity-30" />
            <p class="text-lg font-medium">{{ t('canvas.selectAFolder') }}</p>
            <p class="mt-2 text-sm">{{ t('canvas.selectAFolderDescription') }}</p>
          </div>
          <div
            v-else-if="filteredMediaFiles.length === 0"
            class="flex flex-col items-center justify-center py-20 text-center text-muted-foreground"
          >
            <p class="font-medium">{{ t('canvas.noMediaFiles') }}</p>
            <p class="mt-1 text-xs">{{ t('canvas.noMediaFilesDescription') }}</p>
          </div>

          <!-- Grid -->
          <div
            v-else-if="viewMode === 'grid'"
            class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
          >
            <button
              v-for="f in filteredMediaFiles"
              :key="f.path"
              type="button"
              class="group relative flex flex-col overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-all hover:shadow-md"
              :class="
                gridSelectedPath === f.path
                  ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-border'
              "
              @click.stop="selectGridFile(f)"
            >
              <div class="relative aspect-square bg-muted">
                <MaterialImageModelBadge :file-path="f.path" :file-name="f.name" variant="grid" />
                <img
                  v-if="isImageType(f)"
                  :src="thumbUrl(f.path)"
                  class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                  alt=""
                />
                <video
                  v-else-if="f.type === 'video'"
                  :src="thumbUrl(f.path)"
                  class="size-full object-cover"
                  muted
                  playsinline
                />
                <div
                  v-else
                  class="flex size-full items-center justify-center text-muted-foreground"
                >
                  <File class="size-10" />
                </div>
              </div>
              <div class="space-y-1 border-t border-border bg-card p-2.5">
                <p class="line-clamp-2 break-all text-sm font-semibold leading-snug text-foreground">
                  {{ f.name }}
                </p>
                <div class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{{ formatBytes(f.size) }}</span>
                  <span class="shrink-0">{{ formatDateTime(f.mtime) }}</span>
                </div>
              </div>
            </button>
          </div>

          <!-- List -->
          <div v-else class="w-full space-y-2 overflow-hidden">
            <div
              v-for="f in filteredMediaFiles"
              :key="f.path"
              class="flex min-w-0 cursor-pointer items-center gap-3 rounded-lg border p-3 transition-shadow hover:shadow-md"
              :class="
                gridSelectedPath === f.path
                  ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-border'
              "
              @click.stop="selectGridFile(f)"
            >
              <div class="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                <div v-if="f.type === 'image' && f.name.toLowerCase().endsWith('.png')" class="absolute -right-1 -top-1 z-10">
                  <MaterialImageModelBadge :file-path="f.path" :file-name="f.name" variant="list" />
                </div>
                <img
                  v-if="isImageType(f)"
                  :src="thumbUrl(f.path)"
                  class="size-full object-cover"
                  alt=""
                />
                <video
                  v-else-if="f.type === 'video'"
                  :src="thumbUrl(f.path)"
                  class="size-full object-cover"
                  muted
                  playsinline
                />
                <div v-else class="flex size-full items-center justify-center text-muted-foreground">
                  <File class="size-6" />
                </div>
              </div>
              <div class="min-w-0 flex-1 overflow-hidden">
                <div class="truncate font-medium">{{ f.name }}</div>
                <div class="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span>{{ formatBytes(f.size) }}</span>
                  <span>{{ formatDateTime(f.mtime) }}</span>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  class="rounded-lg p-2 hover:bg-muted"
                  :title="t('canvas.preview')"
                  @click.stop="openPreview(f)"
                >
                  <Eye class="size-4" />
                </button>
                <button
                  type="button"
                  class="rounded-lg p-2 hover:bg-muted"
                  :title="t('canvas.popbar.addToChat')"
                  @click.stop="addMediaToChat(f)"
                >
                  <Heart class="size-4" />
                </button>
              </div>
            </div>
          </div>

          <MaterialDetailPanel
            v-if="gridSelectedDetail"
            variant="panel"
            :file="gridSelectedDetail"
            @close="clearGridSelection"
            @add-to-chat="onDetailAddToChat"
          />
        </div>
      </main>
    </Pane>
  </Splitpanes>

  <MaterialDetailPanel
    v-if="treeDetailFile"
    variant="dialog"
    :open="treeDetailOpen"
    :file="treeDetailFile"
    @update:open="onTreeDetailOpen"
    @add-to-chat="onDetailAddToChat"
  />

  <FilePreviewModal
    :open="previewOpen"
    :file-path="previewPath"
    :file-name="previewName"
    :file-type="previewType"
    @close="previewOpen = false"
  />
</template>

<script setup lang="ts">
import MaterialDetailPanel, {
  type DetailFile,
} from '@/components/material/MaterialDetailPanel.vue'
import FilePreviewModal from '@/components/material/FilePreviewModal.vue'
import MaterialImageModelBadge from '@/components/material/MaterialImageModelBadge.vue'
import MaterialTreeNodes from '@/components/material/MaterialTreeNodes.vue'
import type { FsItem } from '@/components/material/MaterialTreeNodes.vue'
import {
  browseFolderApi,
  getFileServiceUrl,
  getMediaFilesApi,
  getMyAssetsDirPath,
  openFolderInExplorer,
} from '@/api/settings'
import { eventBus } from '@/lib/event'
import { formatBytes, formatDateTime } from '@/lib/formatFile'
import {
  ExternalLink,
  Eye,
  File,
  Folder,
  Grid,
  Heart,
  List,
  RefreshCw,
  Search,
  Star,
} from 'lucide-vue-next'
import { Pane, Splitpanes } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

type MediaItem = {
  name: string
  path: string
  type: string
  size: number
  mtime: number
}

function normalizePath(p: string) {
  return p.replace(/\\/g, '/')
}

function relativePathSegments(home: string, target: string): string[] {
  const h = normalizePath(home).replace(/\/+$/, '')
  const t = normalizePath(target).replace(/\/+$/, '')
  if (!t.toLowerCase().startsWith(h.toLowerCase())) return []
  if (t.toLowerCase() === h.toLowerCase()) return []
  const rest = t.slice(h.length).replace(/^\/+/, '')
  return rest.split('/').filter(Boolean)
}

function joinPathSegment(base: string, segment: string): string {
  const b = base.replace(/[/\\]+$/, '')
  return /\\/.test(b) ? `${b}\\${segment}` : `${b}/${segment}`
}

const loadingRoot = ref(true)
const loadingMedia = ref(false)
const rootItems = ref<FsItem[]>([])
const homePath = ref('')
const shortHomePath = computed(() => {
  const p = homePath.value
  if (!p) return '…'
  return p.length > 42 ? `…${p.slice(-40)}` : p
})

const expandedFolders = ref(new Set<string>())
const childrenCache = ref(new Map<string, FsItem[]>())

const selectedFolderPath = ref('')
const selectedFilePath = ref<string | null>(null)
const myAssetsResolvedPath = ref('')

const mediaFiles = ref<MediaItem[]>([])
const searchTerm = ref('')
const viewMode = ref<'grid' | 'list'>('grid')

const gridSelectedPath = ref<string | null>(null)
const gridSelectedDetail = ref<DetailFile | null>(null)

const treeDetailOpen = ref(false)
const treeDetailFile = ref<DetailFile | null>(null)

const previewOpen = ref(false)
const previewPath = ref('')
const previewName = ref('')
const previewType = ref('')

const folderTitle = computed(() => {
  const p = selectedFolderPath.value
  if (!p) return t('canvas.selectAFolder')
  const parts = p.replace(/\\/g, '/').split('/').filter(Boolean)
  return parts[parts.length - 1] || p
})

const isMyAssetsFolder = computed(
  () =>
    !!myAssetsResolvedPath.value &&
    normalizePath(selectedFolderPath.value).toLowerCase() ===
      normalizePath(myAssetsResolvedPath.value).toLowerCase()
)

const filteredMediaFiles = computed(() => {
  const q = searchTerm.value.trim().toLowerCase()
  if (!q) return mediaFiles.value
  return mediaFiles.value.filter((f) => f.name.toLowerCase().includes(q))
})

function filterTreeItems(items: FsItem[], term: string): FsItem[] {
  if (!term.trim()) return items
  const q = term.trim().toLowerCase()
  const expanded = expandedFolders.value
  const cache = childrenCache.value

  return items.filter((item) => {
    if (item.name.toLowerCase().includes(q)) return true
    if (item.is_directory && expanded.has(item.path)) {
      const kids = cache.get(item.path) ?? []
      return filterTreeItems(kids, term).length > 0
    }
    return false
  })
}

const filteredRootItems = computed(() => filterTreeItems(rootItems.value, searchTerm.value))

function thumbUrl(path: string) {
  return getFileServiceUrl(path)
}

function isImageType(f: MediaItem) {
  return (
    f.type === 'image' ||
    /\.(png|jpe?g|gif|webp|bmp|ico|svg)$/i.test(f.name)
  )
}

function mediaToDetail(f: MediaItem): DetailFile {
  return {
    name: f.name,
    path: f.path,
    type: f.type,
    size: f.size,
    mtime: f.mtime,
  }
}

function selectGridFile(f: MediaItem) {
  gridSelectedPath.value = f.path
  gridSelectedDetail.value = mediaToDetail(f)
}

function clearGridSelection() {
  gridSelectedPath.value = null
  gridSelectedDetail.value = null
}

function openPreview(f: MediaItem) {
  previewPath.value = f.path
  previewName.value = f.name
  previewType.value = f.type === 'video' ? 'video' : 'image'
  previewOpen.value = true
}

function addMediaToChat(f: MediaItem) {
  eventBus.emit('Material::AddImagesToChat', [
    {
      filePath: f.path,
      fileName: f.name,
      fileType: f.type,
    },
  ])
}

function onDetailAddToChat(file: DetailFile) {
  eventBus.emit('Material::AddImagesToChat', [
    {
      filePath: file.path,
      fileName: file.name,
      fileType: file.type ?? 'image',
    },
  ])
}

function onTreeDetailOpen(v: boolean) {
  treeDetailOpen.value = v
  if (!v) treeDetailFile.value = null
}

async function loadRoot() {
  loadingRoot.value = true
  try {
    const res = (await browseFolderApi('')) as {
      current_path: string
      items: FsItem[]
    }
    homePath.value = res.current_path
    rootItems.value = res.items ?? []
  } finally {
    loadingRoot.value = false
  }
}

async function ensureExpandedToFolder(targetPath: string) {
  const home = homePath.value
  const segs = relativePathSegments(home, targetPath)
  const nextExp = new Set(expandedFolders.value)
  const nextCache = new Map(childrenCache.value)
  let cur = home.replace(/[/\\]+$/, '')
  for (const seg of segs) {
    const folderPath = joinPathSegment(cur, seg)
    nextExp.add(folderPath)
    if (!nextCache.has(folderPath)) {
      try {
        const res = (await browseFolderApi(folderPath)) as { items: FsItem[] }
        nextCache.set(folderPath, res.items ?? [])
      } catch {
        break
      }
    }
    cur = folderPath
  }
  expandedFolders.value = nextExp
  childrenCache.value = nextCache
}

async function loadMedia(dirPath: string) {
  loadingMedia.value = true
  try {
    mediaFiles.value = (await getMediaFilesApi(dirPath)) as MediaItem[]
  } catch {
    mediaFiles.value = []
  } finally {
    loadingMedia.value = false
  }
}

async function onToggleExpand(folderPath: string) {
  const next = new Set(expandedFolders.value)
  if (next.has(folderPath)) {
    next.delete(folderPath)
    expandedFolders.value = next
    return
  }
  next.add(folderPath)
  expandedFolders.value = next
  if (!childrenCache.value.has(folderPath)) {
    try {
      const res = (await browseFolderApi(folderPath)) as { items: FsItem[] }
      const m = new Map(childrenCache.value)
      m.set(folderPath, res.items ?? [])
      childrenCache.value = m
    } catch {
      next.delete(folderPath)
      expandedFolders.value = new Set(next)
    }
  }
}

async function onActivateFolder(item: FsItem) {
  await onToggleExpand(item.path)
  selectedFolderPath.value = item.path
  selectedFilePath.value = null
  clearGridSelection()
  await loadMedia(item.path)
}

async function onSelectTreeFile(item: FsItem) {
  selectedFilePath.value = item.path
  clearGridSelection()
  if (item.is_media) {
    previewPath.value = item.path
    previewName.value = item.name
    previewType.value = item.type === 'video' ? 'video' : 'image'
    previewOpen.value = true
  } else {
    treeDetailFile.value = {
      name: item.name,
      path: item.path,
      type: item.type,
      size: item.size,
      mtime: item.mtime,
    }
    treeDetailOpen.value = true
  }
}

async function goMyAssets() {
  try {
    const result = (await getMyAssetsDirPath()) as {
      success: boolean
      path?: string
      error?: string
    }
    if (!result.success || !result.path) {
      await loadRoot()
      selectedFolderPath.value = homePath.value
      myAssetsResolvedPath.value = ''
      await loadMedia(homePath.value)
      return
    }
    myAssetsResolvedPath.value = result.path
    expandedFolders.value = new Set()
    childrenCache.value = new Map()
    selectedFilePath.value = null
    treeDetailFile.value = null
    treeDetailOpen.value = false
    clearGridSelection()
    await loadRoot()
    await ensureExpandedToFolder(result.path)
    selectedFolderPath.value = result.path
    await loadMedia(result.path)
  } catch {
    await loadRoot()
    selectedFolderPath.value = homePath.value
    await loadMedia(homePath.value)
  }
}

async function refreshSidebar() {
  const sel = selectedFolderPath.value
  const expanded = [...expandedFolders.value]
  await loadRoot()
  childrenCache.value = new Map()
  for (const p of expanded) {
    try {
      const res = (await browseFolderApi(p)) as { items: FsItem[] }
      const m = new Map(childrenCache.value)
      m.set(p, res.items ?? [])
      childrenCache.value = m
    } catch {
      /* skip */
    }
  }
  expandedFolders.value = new Set(expanded.filter((p) => childrenCache.value.has(p)))
  selectedFolderPath.value = sel || homePath.value
  await loadMedia(selectedFolderPath.value)
}

async function openCurrentInExplorer() {
  const p = selectedFolderPath.value || homePath.value
  if (!p) return
  try {
    await openFolderInExplorer(p)
  } catch {
    /* ignore */
  }
}

onMounted(() => {
  void goMyAssets()
})
</script>
