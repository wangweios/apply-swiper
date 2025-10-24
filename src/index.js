import ApplySwiper from './ApplySwiper.vue';

// 导出单独的组件
export { ApplySwiper };

// 全局安装方法
const install = (app) => {
  app.component('ApplySwiper', ApplySwiper);
};

// 默认导出插件对象
export default {
  install
};

