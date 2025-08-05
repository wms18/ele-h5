import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import Monitor from './utils/monitor'
import logger from './utils/logger'
import './utils/debug' // 自动加载调试工具

// 初始化监控系统
const monitor = new Monitor({
  apiEndpoint: import.meta.env.VITE_API_ENDPOINT || 'https://your-api-domain.com',
  userId: undefined, // 用户登录后可以设置
});

// 将监控实例挂载到全局，方便其他组件使用
declare global {
  interface Window {
    monitor: Monitor;
    logger: typeof logger;
  }
}

window.monitor = monitor;
window.logger = logger;

// Vue应用错误处理
const app = createApp(App);

app.config.errorHandler = (error, instance, info) => {
  console.error('Vue应用错误:', error, info);
  
  // 记录到日志
  logger.error('Vue应用错误', error, { info, component: instance });
  
  // 上报到监控系统
  monitor.captureError(error, { 
    vueErrorInfo: info, 
    componentInstance: instance 
  });
};

app.mount('#app');

// 记录应用启动
logger.info('应用启动完成', {
  timestamp: Date.now(),
  url: window.location.href,
  userAgent: navigator.userAgent,
});
