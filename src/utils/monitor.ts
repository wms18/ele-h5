/**
 * 前端监控工具类
 * 用于收集和上报前端错误、性能数据、用户行为等
 */

interface ErrorInfo {
  message: string;
  stack?: string;
  url: string;
  line?: number;
  column?: number;
  timestamp: number;
  userAgent: string;
  userId?: string;
}

interface PerformanceInfo {
  type: 'navigation' | 'resource' | 'paint' | 'measure';
  name: string;
  duration: number;
  timestamp: number;
}

interface UserActionInfo {
  type: 'click' | 'scroll' | 'input' | 'page_view';
  target?: string;
  url: string;
  timestamp: number;
  userId?: string;
}

class Monitor {
  private apiEndpoint: string;
  private userId?: string;
  private isEnabled: boolean = true;

  constructor(config: { apiEndpoint: string; userId?: string }) {
    this.apiEndpoint = config.apiEndpoint;
    this.userId = config.userId;
    this.init();
  }

  private init() {
    this.setupErrorMonitoring();
    this.setupPerformanceMonitoring();
    this.setupUserActionMonitoring();
    this.setupUnhandledRejectionMonitoring();
  }

  // 错误监控
  private setupErrorMonitoring() {
    window.addEventListener('error', (event) => {
      const errorInfo: ErrorInfo = {
        message: event.message,
        stack: event.error?.stack,
        url: event.filename,
        line: event.lineno,
        column: event.colno,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        userId: this.userId,
      };
      this.reportError(errorInfo);
    });
  }

  // 未处理的Promise异常监控
  private setupUnhandledRejectionMonitoring() {
    window.addEventListener('unhandledrejection', (event) => {
      const errorInfo: ErrorInfo = {
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        url: window.location.href,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        userId: this.userId,
      };
      this.reportError(errorInfo);
    });
  }

  // 性能监控
  private setupPerformanceMonitoring() {
    // 页面加载性能
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (navigation) {
          this.reportPerformance({
            type: 'navigation',
            name: 'page_load',
            duration: navigation.loadEventEnd - navigation.fetchStart,
            timestamp: Date.now(),
          });
        }

        // FCP (First Contentful Paint)
        const paintEntries = performance.getEntriesByType('paint');
        paintEntries.forEach((entry) => {
          this.reportPerformance({
            type: 'paint',
            name: entry.name,
            duration: entry.startTime,
            timestamp: Date.now(),
          });
        });
      }, 0);
    });
  }

  // 用户行为监控
  private setupUserActionMonitoring() {
    // 页面浏览
    this.reportUserAction({
      type: 'page_view',
      url: window.location.href,
      timestamp: Date.now(),
      userId: this.userId,
    });

    // 点击事件
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      this.reportUserAction({
        type: 'click',
        target: this.getElementSelector(target),
        url: window.location.href,
        timestamp: Date.now(),
        userId: this.userId,
      });
    });
  }

  // 获取元素选择器
  private getElementSelector(element: HTMLElement): string {
    if (element.id) return `#${element.id}`;
    if (element.className) return `.${element.className.split(' ')[0]}`;
    return element.tagName.toLowerCase();
  }

  // 上报错误
  private reportError(errorInfo: ErrorInfo) {
    if (!this.isEnabled) return;
    
    console.error('Frontend Error:', errorInfo);
    this.sendToServer('/api/monitor/error', errorInfo);
  }

  // 上报性能数据
  private reportPerformance(performanceInfo: PerformanceInfo) {
    if (!this.isEnabled) return;
    
    console.log('Performance:', performanceInfo);
    this.sendToServer('/api/monitor/performance', performanceInfo);
  }

  // 上报用户行为
  private reportUserAction(actionInfo: UserActionInfo) {
    if (!this.isEnabled) return;
    
    this.sendToServer('/api/monitor/user-action', actionInfo);
  }

  // 发送数据到服务器
  private async sendToServer(endpoint: string, data: any) {
    try {
      await fetch(`${this.apiEndpoint}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Failed to send monitor data:', error);
    }
  }

  // 手动上报错误
  public captureError(error: Error, context?: any) {
    const errorInfo: ErrorInfo = {
      message: error.message,
      stack: error.stack,
      url: window.location.href,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      userId: this.userId,
    };
    
    if (context) {
      (errorInfo as any).context = context;
    }
    
    this.reportError(errorInfo);
  }

  // 手动上报性能指标
  public capturePerformance(name: string, duration: number) {
    this.reportPerformance({
      type: 'measure',
      name,
      duration,
      timestamp: Date.now(),
    });
  }

  // 设置用户ID
  public setUserId(userId: string) {
    this.userId = userId;
  }

  // 启用/禁用监控
  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }
}

export default Monitor;