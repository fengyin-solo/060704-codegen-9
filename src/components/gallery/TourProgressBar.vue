<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryTourStore } from '@/stores/galleryTour'
import { TOUR_ROUTE } from '@/types'

const galleryTourStore = useGalleryTourStore()

const emit = defineEmits<{
  restart: []
}>()

const currentStepNumber = computed(() => {
  if (!galleryTourStore.tourState) return 0
  return galleryTourStore.tourState.visitedSections.length
})

const totalSteps = TOUR_ROUTE.length
</script>

<template>
  <div class="bg-gray-900/70 rounded-lg border-2 border-diary-fresh/50 p-4 backdrop-blur-sm">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl">🗺️</span>
        <div>
          <h3 class="font-vt323 text-xl text-diary-fresh glow-text">
            展厅导览任务
          </h3>
          <p class="font-vt323 text-sm text-gray-400">
            <template v-if="galleryTourStore.isCompleted">
              ✅ 全部完成！感谢参观
            </template>
            <template v-else-if="galleryTourStore.isInProgress">
              📍 当前：{{ galleryTourStore.currentStep?.title }}
            </template>
            <template v-else>
              待开始
            </template>
          </p>
        </div>
      </div>
      <div class="text-right">
        <div class="font-vt323 text-3xl text-diary-fresh glow-text">
          {{ galleryTourStore.progressPercent }}%
        </div>
        <div class="font-vt323 text-sm text-gray-500">
          {{ currentStepNumber }} / {{ totalSteps }} 展区
        </div>
      </div>
    </div>

    <div class="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700 mb-4">
      <div 
        class="h-full transition-all duration-500 ease-out rounded-full"
        :class="[
          galleryTourStore.isCompleted 
            ? 'bg-gradient-to-r from-diary-fresh via-yellow-400 to-diary-frozen' 
            : 'bg-gradient-to-r from-diary-fresh to-diary-frozen'
        ]"
        :style="{ width: `${galleryTourStore.progressPercent}%` }"
      ></div>
    </div>

    <div class="flex items-center gap-1">
      <div 
        v-for="(step, idx) in galleryTourStore.stepsWithProgress" 
        :key="step.sectionId"
        class="flex-1 relative"
      >
        <div 
          class="h-2 rounded-full transition-all duration-300"
          :class="[
            step.isVisited ? 'bg-diary-fresh' :
            step.isCurrent ? 'bg-diary-frozen animate-pulse' :
            'bg-gray-700'
          ]"
        ></div>
        <div 
          class="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 transition-all duration-300 flex items-center justify-center text-xs"
          :class="[
            step.isVisited ? 'bg-diary-fresh border-diary-fresh text-diary-bg' :
            step.isCurrent ? 'bg-diary-frozen border-diary-frozen text-diary-bg scale-125' :
            'bg-gray-800 border-gray-600 text-gray-500'
          ]"
          :title="step.title"
        >
          <span v-if="step.isVisited">✓</span>
          <span v-else>{{ idx + 1 }}</span>
        </div>
      </div>
    </div>

    <div v-if="galleryTourStore.isInProgress" class="mt-4 flex items-center justify-between gap-3">
      <div 
        v-if="galleryTourStore.currentStep"
        class="flex-1 bg-diary-frozen/10 rounded-lg border border-diary-frozen/30 p-3"
      >
        <div class="flex items-start gap-2">
          <span class="text-xl animate-bounce">👉</span>
          <div class="flex-1">
            <div class="font-vt323 text-diary-frozen text-sm">
              下一站：{{ galleryTourStore.currentStep.title }}
            </div>
            <div class="font-vt323 text-gray-500 text-xs mt-1">
              点击对应展区按钮即可解锁奖励
            </div>
          </div>
        </div>
      </div>
      <button
        v-if="galleryTourStore.isCompleted"
        class="btn-pixel text-diary-frozen border-diary-frozen text-sm whitespace-nowrap"
        @click="emit('restart')"
      >
        🔄 重新导览
      </button>
    </div>

    <div v-if="galleryTourStore.isCompleted" class="mt-4">
      <div class="bg-gradient-to-r from-diary-fresh/20 via-yellow-500/20 to-diary-frozen/20 rounded-lg border border-yellow-500/50 p-4 text-center">
        <div class="text-4xl mb-2">🏆</div>
        <div class="font-vt323 text-xl text-yellow-400 glow-text mb-1">
          恭喜！导览任务完成
        </div>
        <div class="font-vt323 text-sm text-gray-400">
          你已浏览完全部 {{ totalSteps }} 个展区，获得了所有奖励
        </div>
        <button
          class="btn-pixel text-diary-frozen border-diary-frozen text-sm mt-3"
          @click="emit('restart')"
        >
          🔄 再来一次
        </button>
      </div>
    </div>
  </div>
</template>
