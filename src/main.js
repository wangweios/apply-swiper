import { createApp, ref } from 'vue';
import ApplySwiper from './ApplySwiper.vue';

const App = {
  components: {
    ApplySwiper
  },
  setup() {
    const currentIndex = ref(0);
    const items = ref([
      { title: '卡片 1', description: '流畅的动画效果' },
      { title: '卡片 2', description: '橡皮筋边界回弹' },
      { title: '卡片 3', description: '速度感应切换' },
      { title: '卡片 4', description: '精准停靠对齐' },
      { title: '卡片 5', description: '高性能渲染' },
    ]);

    const handleChange = (index) => {
      currentIndex.value = index;
      console.log('切换到卡片:', index);
    };

    return {
      items,
      currentIndex,
      handleChange
    };
  },
  template: `
    <div class="container">
      <h1>ApplySwiper</h1>
      <p class="subtitle">与苹果动画一样丝滑的 Vue3 卡片轮播组件</p>

      <div class="demo-wrapper">
        <div class="swiper-container">
          <ApplySwiper
            :items="items"
            card-width="480px"
            gap="20px"
            start-margin="40px"
            end-margin="40px"
            @change="handleChange"
          >
            <template #default="{ item, index }">
              <div :class="['card', 'card-' + ((index % 5) + 1)]">
                <div class="card-index">{{ index + 1 }}</div>
                <div class="card-title">{{ item.title }}</div>
                <div class="card-desc">{{ item.description }}</div>
              </div>
            </template>
          </ApplySwiper>
        </div>

        <div class="info-box">
          <div class="info-item">
            <span class="info-label">当前卡片:</span>
            <span class="info-value">{{ currentIndex + 1 }} / {{ items.length }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">卡片标题:</span>
            <span class="info-value">{{ items[currentIndex]?.title }}</span>
          </div>
        </div>
      </div>
    </div>
  `
};

createApp(App).mount('#app');

