<script setup lang="ts">
import { computed } from 'vue'
import type { GalleryHall, GallerySection } from '@/types'
import { useGalleryTourStore } from '@/stores/galleryTour'

interface Props {
  halls: GalleryHall[]
  currentHallId: string
  currentSectionId: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'select-hall': [hallId: string]
  'select-section': [sectionId: string]
}>()

const galleryTourStore = useGalleryTourStore()

const currentHall = computed(() => {
  return props.halls.find(h => h.id === props.currentHallId) || props.halls[0]
})

function getHallTourStatus(hallId: string) {
  const hallSections = props.halls.find(h => h.id === hallId)?.sections || []
  const statuses = hallSections.map(s => galleryTourStore.getSectionTourStatus(s.id))
  if (statuses.some(s => s === 'current')) return 'current'
  if (statuses.every(s => s === 'visited')) return 'visited'
  if (statuses.some(s => s === 'visited')) return 'partial'
  return 'upcoming'
}

function getSectionTourClass(sectionId: string) {
  const status = galleryTourStore.getSectionTourStatus(sectionId)
  if (status === 'visited') return '!border-green-500 !bg-green-500/10 !text-green-400'
  if (status === 'current') return '!border-diary-frozen !bg-diary-frozen/20 !text-diary-frozen animate-pulse'
  return ''
}

function getSectionTourBadge(sectionId: string) {
  const status = galleryTourStore.getSectionTourStatus(sectionId)
  if (status === 'visited') return '✅'
  if (status === 'current' && galleryTourStore.isInProgress) return '📍'
  return ''
}

function selectHall(hallId: string) {
  emit('select-hall', hallId)
}

function selectSection(sectionId: string) {
  emit('select-section', sectionId)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap gap-3">
      <button
        v-for="hall in halls"
        :key="hall.id"
        class="px-4 py-2 rounded font-vt323 text-lg transition-all border-2 flex items-center gap-2 relative"
        :class="[
          currentHallId === hall.id
            ? 'bg-diary-fresh/20 border-diary-fresh text-diary-fresh glow-text'
            : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200',
          getHallTourStatus(hall.id) === 'current' ? 'ring-2 ring-diary-frozen ring-offset-2 ring-offset-diary-bg animate-pulse' : '',
          getHallTourStatus(hall.id) === 'visited' ? '!border-green-500/70' : '',
          getHallTourStatus(hall.id) === 'partial' ? '!border-yellow-500/50' : ''
        ]"
        @click="selectHall(hall.id)"
      >
        <span class="text-xl">{{ hall.icon }}</span>
        <span>{{ hall.name }}</span>
        <span 
          v-if="getHallTourStatus(hall.id) === 'visited'"
          class="text-xs text-green-400 ml-1"
        >
          ✅
        </span>
        <span 
          v-else-if="getHallTourStatus(hall.id) === 'current' && galleryTourStore.isInProgress"
          class="text-xs text-diary-frozen ml-1"
        >
          📍
        </span>
        <span 
          v-else-if="getHallTourStatus(hall.id) === 'partial'"
          class="text-xs text-yellow-500 ml-1"
        >
          🔸
        </span>
      </button>
    </div>

    <div 
      v-if="currentHall"
      class="bg-gray-900/50 rounded-lg border border-gray-800 p-4"
    >
      <div class="flex items-start gap-3 mb-4">
        <span class="text-3xl">{{ currentHall.icon }}</span>
        <div>
          <h2 class="font-vt323 text-2xl text-diary-fresh glow-text mb-1">
            {{ currentHall.name }}
          </h2>
          <p class="text-gray-400 font-vt323 text-sm">
            {{ currentHall.description }}
          </p>
        </div>
      </div>

      <div class="ascii-divider text-gray-700 text-sm mb-4">
        ----------------------------------------------------------------
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="section in currentHall.sections"
          :key="section.id"
          class="px-3 py-1.5 rounded font-vt323 text-sm transition-all border-2 flex items-center gap-1.5"
          :class="[
            currentSectionId === section.id
              ? 'bg-diary-fresh/20 border-diary-fresh text-diary-fresh'
              : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200',
            getSectionTourClass(section.id)
          ]"
          @click="selectSection(section.id)"
        >
          <span>{{ section.icon }}</span>
          <span>{{ section.name }}</span>
          <span v-if="getSectionTourBadge(section.id)">
            {{ getSectionTourBadge(section.id) }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
