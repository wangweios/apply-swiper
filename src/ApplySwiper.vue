<template>
    <view 
      class="card-swiper"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
    >
      <view 
        class="card-swiper-track"
        :style="{
          transform: `translateX(${translateX}px)`,
          transition: isAnimating 
            ? 'transform 0.5s cubic-bezier(0.34, 1.8, 0.64, 1)' 
            : 'none'
        }"
      >
        <view
          v-for="(item, index) in items"
          :key="index"
          class="card-swiper-item"
          :style="{
            width: cardWidth,
            marginRight: gap
          }"
        >
          <slot :item="item" :index="index"></slot>
        </view>
      </view>
    </view>
  </template>
  
  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  
  interface Props {
    items: any[]
    cardWidth?: string
    gap?: string
    startMargin?: string
    endMargin?: string
    current?: number
  }
  
  const props = withDefaults(defineProps<Props>(), {
    cardWidth: '480rpx',
    gap: '20rpx',
    startMargin: '40rpx',
    endMargin: '40rpx',
    current: 0,
  })
  
  const emit = defineEmits<{
    change: [index: number]
  }>()
  
   // 将 rpx 或 px 转换为 px
   function rpxToPx(value: string): number {
     const num = parseFloat(value)
     if (value.includes('rpx')) {
       // uni-app 环境：1rpx = 屏幕宽度 / 750
       if (typeof uni !== 'undefined' && uni.getSystemInfoSync) {
         const screenWidth = uni.getSystemInfoSync().windowWidth
         return (num * screenWidth) / 750
       }
       // 非 uni-app 环境，假设屏幕宽度为 375px（iPhone 标准）
       return (num * 375) / 750
     }
     // 已经是 px，直接返回
     return num
   }
  
  const currentIndex = ref(0)
  const translateX = ref(0) // 初始位置会在 onMounted 中设置
  const isAnimating = ref(false)
  const isDragging = ref(false) // 是否正在拖动
  
  let startX = 0
  let startTranslateX = 0
  let startTime = 0
  let lastMoveX = 0
  let lastMoveTime = 0
  let velocityX = 0
  
  // 缓存边界值，避免每次 touchmove 都计算
  let maxTranslateX = 0
  let minTranslateX = 0
  
  // 卡片宽度（包含间距）
  const cardWidthPx = computed(() => {
    return rpxToPx(props.cardWidth) + rpxToPx(props.gap)
  })
  
  // 开始触摸
  function handleTouchStart(e: any) {
    // 停止动画
    isAnimating.value = false
    isDragging.value = true
    
    startX = e.touches[0].pageX
    startTranslateX = translateX.value
    startTime = Date.now()
    lastMoveX = startX
    lastMoveTime = startTime
    velocityX = 0
    
     // 计算并缓存边界值
     maxTranslateX = rpxToPx(props.startMargin)
     const screenWidth = typeof uni !== 'undefined' && uni.getSystemInfoSync 
       ? uni.getSystemInfoSync().windowWidth 
       : window.innerWidth
     const totalContentWidth = props.items.length * rpxToPx(props.cardWidth) + (props.items.length - 1) * rpxToPx(props.gap)
     minTranslateX = screenWidth - totalContentWidth - rpxToPx(props.endMargin)
  }
  
  // 触摸移动
  function handleTouchMove(e: any) {
    const currentX = e.touches[0].pageX
    const deltaX = currentX - startX
    const currentTime = Date.now()
    
    // 计算速度
    if (currentTime - lastMoveTime > 0) {
      velocityX = (currentX - lastMoveX) / (currentTime - lastMoveTime)
    }
    lastMoveX = currentX
    lastMoveTime = currentTime
    
    // 计算新的位置
    let newTranslateX = startTranslateX + deltaX
    
    // 边界橡皮筋效果（类似 Apple Store）
    if (newTranslateX > maxTranslateX) {
      // 超出右边界（第一张卡片向右拖）
      const overflow = newTranslateX - maxTranslateX
      newTranslateX = maxTranslateX + overflow * 0.3
    } else if (newTranslateX < minTranslateX) {
      // 超出左边界（最后一张卡片向左拖）
      const overflow = minTranslateX - newTranslateX
      newTranslateX = minTranslateX - overflow * 0.3
    }
    
    translateX.value = newTranslateX
  }
  
  // 触摸结束
  function handleTouchEnd() {
    isDragging.value = false
    
    const distance = translateX.value - startTranslateX
    
    // 快速滑动阈值
    const velocityThreshold = 0.3
    const distanceThreshold = 50
    
    let targetIndex = currentIndex.value
    
    // 根据速度和距离判断目标索引
    if (Math.abs(velocityX) > velocityThreshold || Math.abs(distance) > distanceThreshold) {
      if (distance > 0 || velocityX > velocityThreshold) {
        // 向右滑，显示上一张
        targetIndex = currentIndex.value - 1
      } else if (distance < 0 || velocityX < -velocityThreshold) {
        // 向左滑，显示下一张
        targetIndex = currentIndex.value + 1
      }
    }
    
    // 限制索引范围
    targetIndex = Math.max(0, Math.min(props.items.length - 1, targetIndex))
    
    // 计算目标位置
    let targetTranslateX: number
    
     if (targetIndex === props.items.length - 1) {
       // 最后一张：右边缘紧贴容器右边缘
       const screenWidth = typeof uni !== 'undefined' && uni.getSystemInfoSync 
         ? uni.getSystemInfoSync().windowWidth 
         : window.innerWidth
       const totalContentWidth = props.items.length * rpxToPx(props.cardWidth) + (props.items.length - 1) * rpxToPx(props.gap)
       targetTranslateX = screenWidth - totalContentWidth - rpxToPx(props.endMargin)
     } else {
      // 其他卡片：基于 index * cardWidth 计算，保持左边距
      targetTranslateX = -(targetIndex * cardWidthPx.value) + rpxToPx(props.startMargin)
    }
    
    // 启用动画并移动到目标位置
    console.log('停靠到索引:', targetIndex, '目标位置:', targetTranslateX)
    isAnimating.value = true
    translateX.value = targetTranslateX
    
    // 更新当前索引
    if (targetIndex !== currentIndex.value) {
      currentIndex.value = targetIndex
      emit('change', targetIndex)
    }
    
    // 动画结束后关闭动画状态（时间与动画时长匹配）
    setTimeout(() => {
      isAnimating.value = false
    }, 500)
  }
  
  // 初始化位置
  onMounted(() => {
    // 设置初始位置为 startMargin，这样第一张卡片左边会有边距
    translateX.value = rpxToPx(props.startMargin)
  })
  </script>
  
  <style scoped lang="scss">
  .card-swiper {
    width: 100%;
    overflow: hidden;
    position: relative;
  }
  
  .card-swiper-track {
    display: flex;
    will-change: transform;
  }
  
  .card-swiper-item {
    flex-shrink: 0;
    display: inline-block;
  }
  </style>
  