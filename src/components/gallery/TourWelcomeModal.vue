<script setup lang="ts">
import { TOUR_ROUTE, TOUR_REWARDS, RARITY_COLORS, RARITY_NAMES } from '@/types'

const emit = defineEmits<{
  start: []
  close: []
}>()
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
    <div class="bg-diary-bg border-2 border-diary-fresh rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" style="box-shadow: 0 0 40px rgba(57, 255, 20, 0.2);">
      <div class="p-6 space-y-6">
        <div class="text-center">
          <div class="text-6xl mb-4">🗺️</div>
          <h2 class="font-vt323 text-4xl text-diary-fresh glow-text mb-2">
            展厅导览任务
          </h2>
          <p class="text-gray-400 font-vt323 text-lg">
            欢迎来到公开展陈馆！跟随导览路线，解锁专属奖励
          </p>
        </div>

        <div class="ascii-divider text-gray-700 text-center">
          =================================================================
        </div>

        <div class="bg-gray-900/50 rounded-lg border border-gray-800 p-4">
          <h3 class="font-vt323 text-xl text-diary-frozen mb-3 flex items-center gap-2">
            <span>📋</span> 导览路线
          </h3>
          <div class="space-y-2">
            <div 
              v-for="(step, idx) in TOUR_ROUTE" 
              :key="step.sectionId"
              class="flex items-start gap-3 p-2 rounded bg-gray-800/30"
            >
              <div class="flex-shrink-0 w-7 h-7 rounded-full bg-diary-fresh/20 border border-diary-fresh text-diary-fresh font-vt323 text-sm flex items-center justify-center">
                {{ idx + 1 }}
              </div>
              <div class="flex-1">
                <div class="font-vt323 text-lg text-gray-200">
                  {{ step.title }}
                </div>
                <div class="font-vt323 text-sm text-gray-500">
                  {{ step.description.slice(0, 40) }}...
                </div>
              </div>
              <div class="flex-shrink-0 text-gray-600 font-vt323 text-sm">
                → 奖励
              </div>
              <div class="flex-shrink-0 text-xl">
                {{ TOUR_REWARDS[idx]?.icon || '🎁' }}
              </div>
            </div>
          </div>
        </div>

        <div class="bg-gray-900/50 rounded-lg border border-gray-800 p-4">
          <h3 class="font-vt323 text-xl text-diary-frozen mb-3 flex items-center gap-2">
            <span>🎁</span> 全部奖励预览
          </h3>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div 
              v-for="reward in TOUR_REWARDS" 
              :key="reward.itemId"
              class="item-card p-3 text-center"
              :class="reward.rarity"
            >
              <div class="text-3xl mb-2">{{ reward.icon }}</div>
              <div class="font-vt323 text-sm text-gray-200">{{ reward.name }}</div>
              <div class="font-vt323 text-xs mt-1" :style="{ color: RARITY_COLORS[reward.rarity] }">
                x{{ reward.count }} · {{ RARITY_NAMES[reward.rarity] }}
              </div>
            </div>
          </div>
        </div>

        <div class="bg-diary-fresh/10 rounded-lg border border-diary-fresh/30 p-4">
          <div class="flex items-start gap-3">
            <span class="text-2xl">💡</span>
            <div class="font-vt323 text-gray-300 text-sm space-y-1">
              <p>• 按照指定顺序浏览每个展区即可自动解锁奖励</p>
              <p>• 点击展区按钮即可完成当前步骤</p>
              <p>• 完成全部 7 个展区可获得终极大奖</p>
              <p>• 进度会自动保存，可随时继续</p>
            </div>
          </div>
        </div>

        <div class="flex gap-4 pt-2">
          <button 
            class="flex-1 btn-pixel text-gray-400 border-gray-600"
            @click="emit('close')"
          >
            稍后再说
          </button>
          <button 
            class="flex-1 btn-pixel text-diary-fresh border-diary-fresh"
            @click="emit('start')"
          >
            🚀 开始导览
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
