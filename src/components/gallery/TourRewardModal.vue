<script setup lang="ts">
import { computed } from 'vue'
import { useGalleryTourStore } from '@/stores/galleryTour'
import { TOUR_ROUTE, TOUR_REWARDS, RARITY_COLORS, RARITY_NAMES } from '@/types'

const galleryTourStore = useGalleryTourStore()

const emit = defineEmits<{
  'view-inventory': []
}>()

const allRewards = computed(() => {
  return TOUR_REWARDS.map(reward => {
    const totalCount = TOUR_REWARDS
      .filter(r => r.itemId === reward.itemId)
      .reduce((sum, r) => sum + r.count, 0)
    return {
      ...reward,
      totalCount,
      isNew: galleryTourStore.pendingRewards.some(p => p.itemId === reward.itemId && p.count === reward.count)
    }
  })
})

const uniqueRewards = computed(() => {
  const seen = new Set<string>()
  return allRewards.value.filter(r => {
    if (seen.has(r.itemId)) return false
    seen.add(r.itemId)
    return true
  })
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
    <div 
      class="bg-diary-bg border-2 rounded-lg max-w-xl w-full shadow-2xl overflow-hidden"
      style="border-color: #ffd700; box-shadow: 0 0 60px rgba(255, 215, 0, 0.4);"
    >
      <div class="bg-gradient-to-r from-yellow-500/20 via-diary-fresh/20 to-diary-frozen/20 p-4 text-center border-b border-yellow-500/50">
        <div class="text-6xl mb-2 animate-bounce">🏆</div>
        <h2 class="font-vt323 text-4xl text-yellow-400 glow-text mb-1">
          导览任务完成！
        </h2>
        <p class="font-vt323 text-lg text-gray-300">
          恭喜你完成了全部 {{ TOUR_ROUTE.length }} 个展区的参观
        </p>
      </div>

      <div class="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
        <div class="bg-gray-900/50 rounded-lg border border-gray-800 p-4">
          <h3 class="font-vt323 text-xl text-diary-fresh mb-3 flex items-center gap-2">
            <span>🎁</span> 获得的全部奖励
          </h3>
          <div class="grid grid-cols-2 gap-3">
            <div 
              v-for="reward in uniqueRewards" 
              :key="reward.itemId"
              class="item-card p-4 text-center relative"
              :class="reward.rarity"
            >
              <div 
                v-if="reward.isNew"
                class="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-vt323 animate-pulse"
              >
                NEW
              </div>
              <div class="text-4xl mb-2">{{ reward.icon }}</div>
              <div class="font-vt323 text-base text-gray-200">{{ reward.name }}</div>
              <div 
                class="font-vt323 text-lg mt-1 glow-text"
                :style="{ color: RARITY_COLORS[reward.rarity] }"
              >
                x{{ reward.totalCount }}
              </div>
              <div 
                class="font-vt323 text-xs mt-1"
                :style="{ color: RARITY_COLORS[reward.rarity] }"
              >
                {{ RARITY_NAMES[reward.rarity] }}
              </div>
            </div>
          </div>
        </div>

        <div class="bg-diary-fresh/10 rounded-lg border border-diary-fresh/30 p-4">
          <div class="space-y-2 font-vt323 text-sm text-gray-300">
            <div class="flex items-center gap-2">
              <span class="text-diary-fresh">✓</span>
              <span>已参观 {{ TOUR_ROUTE.length }} 个展区</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-diary-fresh">✓</span>
              <span>解锁 {{ TOUR_REWARDS.length }} 项奖励</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-diary-fresh">✓</span>
              <span>所有奖励已存入道具仓库</span>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-diary-frozen/10 to-diary-fresh/10 rounded-lg border border-diary-frozen/30 p-4">
          <div class="flex items-start gap-3">
            <span class="text-3xl">🎉</span>
            <div>
              <h4 class="font-vt323 text-lg text-diary-frozen mb-1">感谢参观公开展陈馆！</h4>
              <p class="font-vt323 text-sm text-gray-400 leading-relaxed">
                你现在已经熟悉了展厅的布局，可以自由探索所有展区。
                获得的道具可以用来修复、保存或调整你的日记。
                记得常回来看看，每篇日记都在随时间不断变化！
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="p-4 border-t border-gray-800 flex gap-3">
        <button 
          class="flex-1 btn-pixel text-diary-frozen border-diary-frozen text-base"
          @click="emit('view-inventory')"
        >
          🎒 查看道具仓库
        </button>
        <button 
          class="flex-1 btn-pixel text-diary-fresh border-diary-fresh text-base"
          @click="galleryTourStore.closeRewardModal()"
        >
          继续游览
        </button>
      </div>
    </div>
  </div>
</template>
