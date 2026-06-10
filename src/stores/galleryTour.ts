import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GalleryTourState, TourStep, TourReward } from '@/types'
import { TOUR_ROUTE, TOUR_REWARDS } from '@/types'
import { storage } from '@/utils/storage'
import { globalTimeline } from '@/engine/Timeline'
import { useInventoryStore } from './inventory'
import { useDiaryStore } from './diary'

let _currentUserId: string | null = null

export const useGalleryTourStore = defineStore('galleryTour', () => {
  const tourState = ref<GalleryTourState | null>(null)
  const showWelcomeModal = ref(false)
  const showStepModal = ref(false)
  const showRewardModal = ref(false)
  const pendingRewards = ref<TourReward[]>([])

  const isFirstTime = computed(() => {
    return tourState.value === null || !tourState.value.tourStarted
  })

  const isInProgress = computed(() => {
    return tourState.value?.tourStarted === true && tourState.value?.tourCompleted === false
  })

  const isCompleted = computed(() => {
    return tourState.value?.tourCompleted === true
  })

  const currentStep = computed((): TourStep | null => {
    if (!tourState.value || !isInProgress.value) return null
    const idx = tourState.value.currentStepIndex
    if (idx >= 0 && idx < TOUR_ROUTE.length) {
      const step = { ...TOUR_ROUTE[idx] }
      const diaryStore = useDiaryStore()
      const halls = diaryStore.getGalleryHalls()
      const hall = halls.find(h => h.id === step.hallId)
      const section = hall?.sections.find(s => s.id === step.sectionId)
      if (section) {
        step.exhibitCount = diaryStore.getExhibitsBySection(section).length
      }
      return step
    }
    return null
  })

  const progressPercent = computed(() => {
    if (!tourState.value) return 0
    const total = TOUR_ROUTE.length
    const visited = tourState.value.visitedSections.length
    return Math.round((visited / total) * 100)
  })

  const stepsWithProgress = computed(() => {
    const diaryStore = useDiaryStore()
    const halls = diaryStore.getGalleryHalls()
    return TOUR_ROUTE.map(step => {
      const stepCopy = { ...step }
      const hall = halls.find(h => h.id === step.hallId)
      const section = hall?.sections.find(s => s.id === step.sectionId)
      if (section) {
        stepCopy.exhibitCount = diaryStore.getExhibitsBySection(section).length
      }
      return {
        ...stepCopy,
        isVisited: tourState.value?.visitedSections.includes(step.sectionId) || false,
        isCurrent: tourState.value?.tourStarted && !tourState.value?.tourCompleted 
          ? TOUR_ROUTE[tourState.value.currentStepIndex]?.sectionId === step.sectionId 
          : false
      }
    })
  })

  function init(userId: string) {
    _currentUserId = userId
    const saved = storage.getGalleryTourState(userId)
    if (saved) {
      tourState.value = saved
    } else {
      tourState.value = {
        userId,
        tourStarted: false,
        tourCompleted: false,
        currentStepIndex: 0,
        visitedSections: [],
        unlockedRewards: [],
        startedAt: null,
        completedAt: null
      }
    }
  }

  function saveState() {
    if (_currentUserId && tourState.value) {
      storage.saveGalleryTourState(_currentUserId, tourState.value)
    }
  }

  function startTour() {
    if (!_currentUserId) return
    
    tourState.value = {
      userId: _currentUserId,
      tourStarted: true,
      tourCompleted: false,
      currentStepIndex: 0,
      visitedSections: [],
      unlockedRewards: [],
      startedAt: globalTimeline.getTime(),
      completedAt: null
    }
    saveState()
    showWelcomeModal.value = false
    showStepModal.value = true
  }

  function checkCurrentSection(hallId: string, sectionId: string): {
    shouldVisit: boolean
    isCorrectNext: boolean
    stepInfo: TourStep | null
  } {
    if (!isInProgress.value || !currentStep.value) {
      return { shouldVisit: false, isCorrectNext: false, stepInfo: null }
    }

    const step = currentStep.value
    const isCorrectNext = step.hallId === hallId && step.sectionId === sectionId
    const alreadyVisited = tourState.value?.visitedSections.includes(sectionId) || false

    return {
      shouldVisit: isCorrectNext && !alreadyVisited,
      isCorrectNext,
      stepInfo: step
    }
  }

  function visitSection(sectionId: string): TourReward[] {
    if (!tourState.value || !isInProgress.value) return []

    const stepIdx = TOUR_ROUTE.findIndex(s => s.sectionId === sectionId)
    if (stepIdx === -1) return []
    if (stepIdx !== tourState.value.currentStepIndex) return []
    if (tourState.value.visitedSections.includes(sectionId)) return []

    tourState.value.visitedSections.push(sectionId)

    const rewards: TourReward[] = []
    const reward = TOUR_REWARDS[stepIdx]
    if (reward) {
      rewards.push(reward)
      tourState.value.unlockedRewards.push(reward.itemId)
      
      const inventoryStore = useInventoryStore()
      inventoryStore.addItem(reward.itemId, reward.count)
    }

    if (stepIdx === TOUR_ROUTE.length - 1) {
      tourState.value.tourCompleted = true
      tourState.value.currentStepIndex = TOUR_ROUTE.length
      tourState.value.completedAt = globalTimeline.getTime()
      saveState()
      pendingRewards.value = rewards
      showRewardModal.value = true
      showStepModal.value = false
    } else {
      tourState.value.currentStepIndex = stepIdx + 1
      saveState()
      pendingRewards.value = rewards
      showStepModal.value = true
    }

    return rewards
  }

  function goToStep(stepIndex: number) {
    if (!tourState.value || !isInProgress.value) return
    if (stepIndex < 0 || stepIndex >= TOUR_ROUTE.length) return

    const targetSectionId = TOUR_ROUTE[stepIndex].sectionId
    if (!tourState.value.visitedSections.includes(targetSectionId)) {
      tourState.value.currentStepIndex = stepIndex
      saveState()
    }
  }

  function showWelcome() {
    if (isFirstTime.value) {
      showWelcomeModal.value = true
    }
  }

  function closeWelcomeModal() {
    showWelcomeModal.value = false
  }

  function closeStepModal() {
    showStepModal.value = false
  }

  function closeRewardModal() {
    showRewardModal.value = false
    pendingRewards.value = []
  }

  function resetTour() {
    if (!_currentUserId) return
    
    tourState.value = {
      userId: _currentUserId,
      tourStarted: false,
      tourCompleted: false,
      currentStepIndex: 0,
      visitedSections: [],
      unlockedRewards: [],
      startedAt: null,
      completedAt: null
    }
    saveState()
  }

  function getSectionTourStatus(sectionId: string): 'upcoming' | 'current' | 'visited' {
    if (!tourState.value || !tourState.value.tourStarted) return 'upcoming'
    if (tourState.value.visitedSections.includes(sectionId)) return 'visited'
    if (TOUR_ROUTE[tourState.value.currentStepIndex]?.sectionId === sectionId) return 'current'
    return 'upcoming'
  }

  return {
    tourState,
    showWelcomeModal,
    showStepModal,
    showRewardModal,
    pendingRewards,
    isFirstTime,
    isInProgress,
    isCompleted,
    currentStep,
    progressPercent,
    stepsWithProgress,
    init,
    startTour,
    checkCurrentSection,
    visitSection,
    goToStep,
    showWelcome,
    closeWelcomeModal,
    closeStepModal,
    closeRewardModal,
    resetTour,
    getSectionTourStatus
  }
})
