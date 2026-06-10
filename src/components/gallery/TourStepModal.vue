<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryTourStore } from '@/stores/galleryTour'
import { TOUR_ROUTE, TOUR_REWARDS, RARITY_COLORS, RARITY_NAMES } from '@/types'

const galleryTourStore = useGalleryTourStore()

const emit = defineEmits<{
  'goto-step': [hallId: string, sectionId: string]
}>()

const currentStep = computed(() => galleryTourStore.currentStep)
const currentStepIndex = computed(() => galleryTourStore.tourState?.currentStepIndex ?? 0)
const currentReward = computed(() => TOUR_REWARDS[currentStepIndex.value - 1])
const lastReward = computed(() => galleryTourStore.pendingRewards[0])
const isFirstStep = computed(() => currentStepIndex.value === 0)
const nextStep = computed(() => {
  if (currentStepIndex.value + 1 < TOUR_ROUTE.length) {
    return TOUR_ROUTE[currentStepIndex.value + 1]
  }
  return null
})

function gotoNextStep() {
  if (currentStep.value) {
    emit('goto-step', currentStep.value.hallId, currentStep.value.sectionId)
    galleryTourStore.closeStepModal()
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
    <div 
      class="bg-diary-bg border-2 rounded-lg max-w-lg w-full shadow-2xl overflow-hidden"
      :class="isFirstStep ? 'border-diary-frozen' : 'border-diary-fresh'"
      :style="{ boxShadow: isFirstStep ? '0 0 40px rgba(0, 212, 255, 0.3)' : '0 0 40px rgba(57, 255, 20, 0.3)' }"
    >
      <div 
        class="p-2 text-center font-vt323 text-sm"
        :class="isFirstStep ? 'bg-diary-frozen/20 text-diary-frozen' : 'bg-diary-fresh/20 text-diary-fresh'"
      >
        <template v-if="isFirstStep">
          🚀 导览开始！前往第一站
        </template>
        <template v-else>
          ✅ 展区解锁成功！
        </template>
      </div>

      <div class="p-6 space-y-5">
        <template v-if="lastReward && !isFirstStep">
          <div class="text-center">
            <div 
              class="inline-flex items-center justify-center w-20 h-20 rounded-full text-5xl mb-3"
              :style="{ 
                backgroundColor: `${RARITY_COLORS[lastReward.rarity]}20`,
                borderColor: RARITY_COLORS[lastReward.rarity],
                boxShadow: `0 0 30px ${RARITY_COLORS[lastReward.rarity]}40`
              }"
              style="border-width: 2px;"
            >
              {{ lastReward.icon }}
            </div>
            <h3 class="font-vt323 text-2xl text-diary-fresh glow-text mb-1">
              获得奖励！
            </h3>
            <div class="flex items-center justify-center gap-2">
              <span class="font-vt323 text-lg text-gray-200">{{ lastReward.name }}</span>
              <span class="font-vt323 text-sm" :style="{ color: RARITY_COLORS[lastReward.rarity] }">
                x{{ lastReward.count }}
              </span>
              <span 
                class="font-vt323 text-xs px-2 py-0.5 rounded"
                :style="{ 
                  backgroundColor: `${RARITY_COLORS[lastReward.rarity]}20`,
                  color: RARITY_COLORS[lastReward.rarity]
                }"
              >
                {{ RARITY_NAMES[lastReward.rarity] }}
              </span>
            </div>
            <p class="font-vt323 text-sm text-gray-500 mt-2">
              已添加到你的道具仓库
            </p>
          </div>

          <div class="ascii-divider text-gray-700 text-center">
            ------------------------------------------------------------
          </div>
        </template>

        <div v-if="currentStep" class="space-y-4">
          <div class="flex items-center gap-4">
            <div 
              class="flex-shrink-0 w-14 h-14 rounded-lg flex items-center justify-center text-3xl"
              :class="isFirstStep ? 'bg-diary-frozen/20 border border-diary-frozen' : 'bg-diary-fresh/20 border border-diary-fresh'"
            >
              📍
            </div>
            <div>
              <div class="font-vt323 text-sm text-gray-500">
                第 {{ currentStepIndex + 1 }} / {{ TOUR_ROUTE.length }} 站
              </div>
              <h4 class="font-vt323 text-2xl" :class="isFirstStep ? 'text-diary-frozen' : 'text-diary-fresh'">
                {{ currentStep.title }}
              </h4>
            </div>
          </div>

          <p class="font-vt323 text-gray-300 text-base leading-relaxed bg-gray-900/50 rounded-lg p-4 border border-gray-800">
            {{ currentStep.description }}
          </p>

          <div class="flex items-center justify-between bg-gray-900/50 rounded-lg p-3 border border-gray-800">
            <div class="flex items-center gap-2">
              <span class="text-xl">🖼️</span>
              <span class="font-vt323 text-gray-400 text-sm">当前展品</span>
            </div>
            <span class="font-vt323 text-xl text-diary-fresh">
              {{ currentStep.exhibitCount }} 件
            </span>
          </div>

          <div v-if="!isFirstStep" class="bg-diary-fresh/10 rounded-lg p-3 border border-diary-fresh/30">
            <div class="flex items-start gap-2">
              <span class="text-xl">🎁</span>
              <div class="flex-1">
                <div class="font-vt323 text-sm text-diary-fresh">
                  本站奖励预览
                </div>
                <div class="font-vt323 text-sm text-gray-400 mt-1">
                  {{ TOUR_REWARDS[currentStepIndex]?.icon }} {{ TOUR_REWARDS[currentStepIndex]?.name }} 
                  x{{ TOUR_REWARDS[currentStepIndex]?.count }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3 pt-2">
          <button 
            class="flex-1 btn-pixel text-gray-400 border-gray-600 text-base"
            @click="galleryTourStore.closeStepModal()"
          >
            稍后查看
          </button>
          <button 
            class="flex-1 btn-pixel text-base"
            :class="isFirstStep ? 'text-diary-frozen border-diary-frozen' : 'text-diary-fresh border-diary-fresh'"
            @click="gotoNextStep"
          >
            📍 前往该展区
          </button>
        </div>

        <div v-if="nextStep && !isFirstStep" class="pt-2 border-t border-gray-800">
          <div class="flex items-center gap-2 text-sm">
            <span class="text-gray-600 font-vt323">下一站预览：</span>
            <span class="text-gray-500 font-vt323">{{ nextStep.title }}</span>
            <span class="text-gray-700 font-vt323">→</span>
            <span class="text-xl">{{ TOUR_REWARDS[currentStepIndex + 1]?.icon }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
