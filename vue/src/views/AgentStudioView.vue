<template>
  <div class="flex flex-col h-screen w-screen">
    <TopMenu />
    <div class="flex-1 min-h-0">
      <VueFlow
        v-model:nodes="nodes"
        v-model:edges="edges"
        :node-types="nodeTypes"
        fit-view-on-init
        @connect="onConnect"
      >
        <Background />
        <Controls />
        <MiniMap />
      </VueFlow>
    </div>
  </div>
</template>

<script setup lang="ts">
import AgentNode from '@/components/agent/AgentNode.vue'
import TopMenu from '@/components/layout/TopMenu.vue'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import {
  VueFlow,
  addEdge,
  type Connection,
  type Edge,
  type Node,
  type NodeTypesObject,
} from '@vue-flow/core'
import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import { markRaw, ref, watch } from 'vue'

const LOCAL_STORAGE_KEY = 'agent-studio-graph-vue'

const defaultNodes: Node[] = [
  { id: '1', type: 'agent', position: { x: 0, y: 0 }, data: { label: '1' } },
  { id: '2', type: 'agent', position: { x: 220, y: 120 }, data: { label: '2' } },
]

function loadGraph(): { nodes: Node[]; edges: Edge[] } {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return { nodes: p.nodes || defaultNodes, edges: p.edges || [] }
    }
  } catch {
    /* ignore */
  }
  return { nodes: defaultNodes, edges: [] }
}

const initial = loadGraph()
const nodes = ref<Node[]>(initial.nodes)
const edges = ref<Edge[]>(initial.edges)

const nodeTypes = { agent: markRaw(AgentNode) } as NodeTypesObject

function onConnect(c: Connection) {
  edges.value = (addEdge as (conn: unknown, es: unknown) => Edge[])(c, edges.value)
}

function persistGraph() {
  localStorage.setItem(
    LOCAL_STORAGE_KEY,
    JSON.stringify({ nodes: nodes.value, edges: edges.value })
  )
}

watch(nodes, persistGraph, { deep: true })
watch(edges, persistGraph, { deep: true })
</script>
