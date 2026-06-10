<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDiaryStore } from '@/stores/diary'
import { useUserStore } from '@/stores/user'
import { useGalleryTourStore } from '@/stores/galleryTour'
import { pluginLoader } from '@/engine/PluginLoader'
import HallNavigator from '@/components/gallery/HallNavigator.vue'
import SectionIntro from '@/components/gallery/SectionIntro.vue'
import ExhibitCard from '@/components/gallery/ExhibitCard.vue'
import TourWelcomeModal from '@/components/gallery/TourWelcomeModal.vue'
import TourProgressBar from '@/components/gallery/TourProgressBar.vue'
import TourStepModal from '@/components/gallery/TourStepModal.vue'
import TourRewardModal from '@/components/gallery/TourRewardModal.vue'
import type { GalleryHall, GallerySection } from '@/types'

const router = useRouter()
const diaryStore = useDiaryStore()
const userStore = useUserStore()
const galleryTourStore = useGalleryTourStore()

const halls = ref<GalleryHall[]>([])
const currentHallId = ref('theme-hall')
const currentSectionId = ref('love-letters')
const isLoading = ref(true)
const isTourInitialized = ref(false)

const currentHall = computed(() => {
  return halls.value.find(h => h.id === currentHallId.value) || halls.value[0]
})

const currentSection = computed((): GallerySection | null => {
  if (!currentHall.value) return null
  return currentHall.value.sections.find(s => s.id === currentSectionId.value) || currentHall.value.sections[0] || null
})

const exhibits = computed(() => {
  if (!currentSection.value) return []
  return diaryStore.getExhibitsBySection(currentSection.value)
})

const totalExhibitCount = computed(() => {
  return diaryStore.publicDiaries.length
})

const sectionTourHint = computed(() => {
  if (!galleryTourStore.isInProgress || !currentSection.value) return null
  const check = galleryTourStore.checkCurrentSection(currentHallId.value, currentSectionId.value)
  if (check.isCorrectNext) {
    return {
      text: '🎉 这是导览任务的下一站！点击下方按钮完成参观',
      type: 'current' as const
    }
  }
  const status = galleryTourStore.getSectionTourStatus(currentSectionId.value)
  if (status === 'visited') {
    return {
      text: '✅ 你已完成此展区的参观',
      type: 'visited' as const
    }
  }
  return {
    text: '📍 此展区不在当前导览路径中，可自由探索',
    type: 'upcoming' as const
  }
})

async function init() {
  isLoading.value = true
  await pluginLoader.loadAll()
  halls.value = diaryStore.getGalleryHalls()
  
  if (halls.value.length > 0) {
    currentHallId.value = halls.value[0].id
    if (halls.value[0].sections.length > 0) {
      currentSectionId.value = halls.value[0].sections[0].id
    }
  }

  if (userStore.currentUserId) {
    if (!isTourInitialized.value) {
      galleryTourStore.init(userStore.currentUserId)
      isTourInitialized.value = true
    }
    setTimeout(() => {
      galleryTourStore.showWelcome()
    }, 600)
  }
  
  isLoading.value = false
}

function handleSelectHall(hallId: string) {
  currentHallId.value = hallId
  const hall = halls.value.find(h => h.id === hallId)
  if (hall && hall.sections.length > 0) {
    currentSectionId.value = hall.sections[0].id
  }
}

function handleSelectSection(sectionId: string) {
  const hall = halls.value.find(h => h.id === currentHallId.value)
  const section = hall?.sections.find(s => s.id === sectionId)
  if (section) {
    currentSectionId.value = sectionId
  }
}

function handleGotoStep(hallId: string, sectionId: string) {
  currentHallId.value = hallId
  const hall = halls.value.find(h => h.id === hallId)
  if (hall) {
    const section = hall.sections.find(s => s.id === sectionId)
    if (section) {
      currentSectionId.value = sectionId
    }
  }
}

function handleVisitCurrentSection() {
  if (currentSection.value) {
    galleryTourStore.visitSection(currentSectionId.value)
  }
}

function handleStartTour() {
  if (userStore.currentUserId && !isTourInitialized.value) {
    galleryTourStore.init(userStore.currentUserId)
    isTourInitialized.value = true
  }
  galleryTourStore.startTour()
  setTimeout(() => {
    if (galleryTourStore.currentStep) {
      handleGotoStep(galleryTourStore.currentStep.hallId, galleryTourStore.currentStep.sectionId)
    }
  }, 50)
}

function handleRestartTour() {
  galleryTourStore.resetTour()
  galleryTourStore.startTour()
  if (galleryTourStore.currentStep) {
    handleGotoStep(galleryTourStore.currentStep.hallId, galleryTourStore.currentStep.sectionId)
  }
}

function handleViewInventory() {
  galleryTourStore.closeRewardModal()
  router.push('/inventory')
}

watch(() => userStore.currentUserId, (newUserId) => {
  if (newUserId && !isTourInitialized.value) {
    galleryTourStore.init(newUserId)
    isTourInitialized.value = true
  }
})

onMounted(() => {
  init()
})
</script>

<template>
  <div class="space-y-6">
    <TourWelcomeModal
      v-if="galleryTourStore.showWelcomeModal"
      @start="handleStartTour"
      @close="galleryTourStore.closeWelcomeModal()"
    />

    <TourStepModal
      v-if="galleryTourStore.showStepModal"
      @goto-step="handleGotoStep"
    />

    <TourRewardModal
      v-if="galleryTourStore.showRewardModal"
      @view-inventory="handleViewInventory"
    />

    <div class="text-center py-8 bg-gradient-to-b from-gray-900/50 to-transparent rounded-lg">
      <div class="text-6xl mb-4">🏛️</div>
      <h1 class="font-vt323 text-4xl text-diary-fresh glow-text mb-2">
        公开展陈馆
      </h1>
      <p class="text-gray-400 font-vt323 text-lg mb-2">
        漫步于数字腐朽的艺术殿堂，感受时间赋予的独特美学
      </p>
      <p class="text-gray-500 font-vt323 text-sm">
        目前馆内共展出 <span class="text-diary-fresh">{{ totalExhibitCount }}</span> 件公开作品
      </p>
    </div>

    <div v-if="!isLoading" class="space-y-4">
      <TourProgressBar
        v-if="galleryTourStore.isInProgress || galleryTourStore.isCompleted"
        @restart="handleRestartTour"
      />

      <div 
        v-if="galleryTourStore.isFirstTime"
        class="bg-diary-frozen/10 rounded-lg border border-diary-frozen/30 p-4 flex items-center justify-between gap-4"
      >
        <div class="flex items-center gap-3">
          <span class="text-3xl animate-bounce">🗺️</span>
          <div>
            <div class="font-vt323 text-lg text-diary-frozen">
              首次参观？开启展厅导览任务
            </div>
            <div class="font-vt323 text-sm text-gray-400">
              跟随指定路线浏览7个展区，解锁专属道具奖励
            </div>
          </div>
        </div>
        <button 
          class="btn-pixel text-diary-frozen border-diary-frozen whitespace-nowrap"
          @click="handleStartTour"
        >
          🚀 开始导览
        </button>
      </div>

      <div 
        v-if="galleryTourStore.isCompleted"
        class="bg-green-500/10 rounded-lg border border-green-500/30 p-4 flex items-center justify-between gap-4"
      >
        <div class="flex items-center gap-3">
          <span class="text-3xl">🏆</span>
          <div>
            <div class="font-vt323 text-lg text-green-400">
              导览任务已完成！
            </div>
            <div class="font-vt323 text-sm text-gray-400">
              你已领取全部奖励，可自由探索所有展区
            </div>
          </div>
        </div>
        <button 
          class="btn-pixel text-green-400 border-green-400 whitespace-nowrap"
          @click="handleRestartTour"
        >
          🔄 重新导览
        </button>
      </div>
    </div>

    <div class="ascii-divider text-gray-700">
      ================================================================================
    </div>

    <div v-if="isLoading" class="text-center py-16">
      <div class="text-4xl mb-4 animate-pulse">🎨</div>
      <p class="text-gray-500 font-vt323 text-xl">正在布置展厅...</p>
    </div>

    <template v-else>
      <HallNavigator
        :halls="halls"
        :current-hall-id="currentHallId"
        :current-section-id="currentSectionId"
        @select-hall="handleSelectHall"
        @select-section="handleSelectSection"
      />

      <div v-if="sectionTourHint" class="space-y-3">
        <div 
          class="rounded-lg border p-4 flex items-center justify-between gap-4"
          :class="[
            sectionTourHint.type === 'current' 
              ? 'bg-diary-frozen/10 border-diary-frozen/50' :
            sectionTourHint.type === 'visited' 
              ? 'bg-green-500/10 border-green-500/30' :
              'bg-gray-900/50 border-gray-800'
          ]"
        >
          <div class="flex items-center gap-3 flex-1">
            <div 
              class="font-vt323 text-base"
              :class="[
                sectionTourHint.type === 'current' ? 'text-diary-frozen' :
                sectionTourHint.type === 'visited' ? 'text-green-400' :
                'text-gray-400'
              ]"
            >
              {{ sectionTourHint.text }}
            </div>
          </div>
          <button
            v-if="sectionTourHint.type === 'current'"
            class="btn-pixel text-diary-frozen border-diary-frozen text-sm whitespace-nowrap"
            @click="handleVisitCurrentSection"
          >
            ✅ 完成参观，领取奖励
          </button>
        </div>

        <button
          v-if="sectionTourHint.type === 'current'"
          class="w-full btn-pixel text-diary-frozen border-diary-frozen text-base py-3"
          style="box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);"
          @click="handleVisitCurrentSection"
        >
          🎯 确认完成本站参观，领取奖励
        </button>
      </div>

      <SectionIntro
        :section="currentSection"
        :exhibit-count="exhibits.length"
      />

      <div v-if="exhibits.length === 0" class="text-center py-16 bg-gray-900/30 rounded-lg border border-gray-800">
        <div class="text-6xl mb-4 opacity-50">🖼️</div>
        <p class="text-gray-500 font-vt323 text-xl mb-2">
          此展区暂无展品
        </p>
        <p class="text-gray-600 font-vt323 text-sm">
          试试切换到其他展区，也许会有惊喜发现
        </p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <ExhibitCard
          v-for="exhibit in exhibits"
          :key="exhibit.diary.id"
          :exhibit="exhibit"
        />
      </div>
    </template>

    <div class="ascii-divider text-gray-700 mt-12">
      ================================================================================
    </div>

    <div class="text-center text-gray-600 font-vt323 text-sm py-4 space-y-2">
      <p>💡 小贴士：每篇日记都在随时间不断变化，现在看到的样子，下次再来可能就不同了</p>
      <p 
        v-if="galleryTourStore.isFirstTime" 
        class="text-diary-frozen cursor-pointer hover:text-diary-frozen/80 transition-colors"
        @click="handleStartTour"
      >
        🗺️ 点击开启展厅导览任务，浏览指定展区领取奖励
      </p>
    </div>
  </div>
</template>
