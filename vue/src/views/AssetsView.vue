<template>
  <div class="flex flex-col h-screen w-screen overflow-hidden">
    <TopMenu />
    <div class="flex-1 min-h-0">
      <MaterialLibrary />
    </div>
  </div>
</template>

<script setup lang="ts">
import MaterialLibrary from '@/components/material/MaterialLibrary.vue'
import TopMenu from '@/components/layout/TopMenu.vue'
</script>
