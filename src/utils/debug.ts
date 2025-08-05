/**
 * 调试工具类
 * 提供开发环境下的调试面板、性能监控、状态查看等功能
 */

import logger from './logger';

interface DebugInfo {
  userAgent: string;
  url: string;
  timestamp: number;
  performance: any;
  localStorage: any;
  sessionStorage: any;
  cookies: string;
  screenResolution: string;
  viewportSize: string;
  connectionType?: string;
}

class DebugTool {
  private isVisible: boolean = false;
  private debugPanel?: HTMLElement;
  private keySequence: string[] = [];
  private targetSequence: string[] = ['d', 'e', 'b', 'u', 'g']; // 输入"debug"显示面板

  constructor() {
    this.init();
  }

  private init() {
    // 只在开发环境启用
    if (!import.meta.env.DEV) return;

    this.setupKeyboardShortcuts();
    this.createDebugPanel();
    
    // 监听控制台命令
    this.setupConsoleCommands();
  }

  private setupKeyboardShortcuts() {
    document.addEventListener('keydown', (event) => {
      // Ctrl + Shift + D 快捷键
      if (event.ctrlKey && event.shiftKey && event.key === 'D') {
        event.preventDefault();
        this.toggle();
        return;
      }

      // 连续输入"debug"
      this.keySequence.push(event.key.toLowerCase());
      if (this.keySequence.length > this.targetSequence.length) {
        this.keySequence.shift();
      }

      if (this.keySequence.join('') === this.targetSequence.join('')) {
        this.show();
        this.keySequence = [];
      }
    });
  }

  private createDebugPanel() {
    this.debugPanel = document.createElement('div');
    this.debugPanel.id = 'debug-panel';
    this.debugPanel.innerHTML = `
      <div class="debug-header">
        <h3>🛠️ 调试面板</h3>
        <button id="debug-close">×</button>
      </div>
      <div class="debug-content">
        <div class="debug-tabs">
          <button class="debug-tab active" data-tab="logs">日志</button>
          <button class="debug-tab" data-tab="performance">性能</button>
          <button class="debug-tab" data-tab="storage">存储</button>
          <button class="debug-tab" data-tab="network">网络</button>
          <button class="debug-tab" data-tab="system">系统</button>
        </div>
        <div class="debug-tab-content">
          <div id="debug-logs" class="debug-tab-panel active"></div>
          <div id="debug-performance" class="debug-tab-panel"></div>
          <div id="debug-storage" class="debug-tab-panel"></div>
          <div id="debug-network" class="debug-tab-panel"></div>
          <div id="debug-system" class="debug-tab-panel"></div>
        </div>
      </div>
    `;

    this.styleDebugPanel();
    document.body.appendChild(this.debugPanel);

    this.setupPanelEvents();
    this.updateContent();
  }

  private styleDebugPanel() {
    const style = document.createElement('style');
    style.textContent = `
      #debug-panel {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 400px;
        height: 500px;
        background: #1a1a1a;
        color: #ffffff;
        border: 1px solid #333;
        border-radius: 8px;
        z-index: 10000;
        font-family: 'Courier New', monospace;
        font-size: 12px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        display: none;
        resize: both;
        overflow: hidden;
      }

      .debug-header {
        background: #2d2d2d;
        padding: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #333;
      }

      .debug-header h3 {
        margin: 0;
        font-size: 14px;
      }

      #debug-close {
        background: #ff4444;
        color: white;
        border: none;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
      }

      .debug-tabs {
        display: flex;
        background: #2d2d2d;
        border-bottom: 1px solid #333;
      }

      .debug-tab {
        background: transparent;
        color: #ccc;
        border: none;
        padding: 8px 12px;
        cursor: pointer;
        font-size: 11px;
        border-right: 1px solid #333;
      }

      .debug-tab.active {
        background: #1a1a1a;
        color: #fff;
      }

      .debug-content {
        height: calc(100% - 60px);
        overflow: hidden;
      }

      .debug-tab-content {
        height: calc(100% - 32px);
        overflow: hidden;
      }

      .debug-tab-panel {
        height: 100%;
        padding: 10px;
        overflow-y: auto;
        display: none;
      }

      .debug-tab-panel.active {
        display: block;
      }

      .debug-item {
        margin-bottom: 8px;
        padding: 4px;
        background: #2d2d2d;
        border-radius: 3px;
      }

      .debug-key {
        color: #4CAF50;
        font-weight: bold;
      }

      .debug-value {
        color: #FFC107;
      }

      .debug-log-entry {
        margin-bottom: 4px;
        padding: 2px 4px;
        border-radius: 2px;
        font-size: 11px;
      }

      .debug-log-debug { background: #333; }
      .debug-log-info { background: #1976D2; }
      .debug-log-warn { background: #FF9800; }
      .debug-log-error { background: #F44336; }

      @media (max-width: 768px) {
        #debug-panel {
          width: calc(100vw - 40px);
          height: calc(100vh - 100px);
          top: 50px;
          right: 20px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  private setupPanelEvents() {
    if (!this.debugPanel) return;

    // 关闭按钮
    const closeBtn = this.debugPanel.querySelector('#debug-close');
    closeBtn?.addEventListener('click', () => this.hide());

    // 标签切换
    const tabs = this.debugPanel.querySelectorAll('.debug-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const tabId = target.dataset.tab;
        this.switchTab(tabId!);
      });
    });

    // 拖拽移动
    this.makeDraggable();
  }

  private makeDraggable() {
    if (!this.debugPanel) return;

    const header = this.debugPanel.querySelector('.debug-header') as HTMLElement;
    let isDragging = false;
    let currentX = 0;
    let currentY = 0;
    let initialX = 0;
    let initialY = 0;

    header.addEventListener('mousedown', (e) => {
      if (e.target === this.debugPanel!.querySelector('#debug-close')) return;
      
      isDragging = true;
      initialX = e.clientX - this.debugPanel!.offsetLeft;
      initialY = e.clientY - this.debugPanel!.offsetTop;
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;

      this.debugPanel!.style.left = currentX + 'px';
      this.debugPanel!.style.top = currentY + 'px';
      this.debugPanel!.style.right = 'auto';
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  private switchTab(tabId: string) {
    if (!this.debugPanel) return;

    // 切换标签状态
    const tabs = this.debugPanel.querySelectorAll('.debug-tab');
    const panels = this.debugPanel.querySelectorAll('.debug-tab-panel');

    tabs.forEach(tab => tab.classList.remove('active'));
    panels.forEach(panel => panel.classList.remove('active'));

    const activeTab = this.debugPanel.querySelector(`[data-tab="${tabId}"]`);
    const activePanel = this.debugPanel.querySelector(`#debug-${tabId}`);

    activeTab?.classList.add('active');
    activePanel?.classList.add('active');

    // 更新对应面板内容
    this.updateTabContent(tabId);
  }

  private updateTabContent(tabId: string) {
    switch (tabId) {
      case 'logs':
        this.updateLogsTab();
        break;
      case 'performance':
        this.updatePerformanceTab();
        break;
      case 'storage':
        this.updateStorageTab();
        break;
      case 'network':
        this.updateNetworkTab();
        break;
      case 'system':
        this.updateSystemTab();
        break;
    }
  }

  private updateLogsTab() {
    const panel = this.debugPanel?.querySelector('#debug-logs');
    if (!panel) return;

    const logs = logger.getLogs().slice(-50); // 最近50条日志
    const stats = logger.getStats();

    panel.innerHTML = `
      <div class="debug-item">
        <div class="debug-key">日志统计:</div>
        <div>总计: ${stats.total} | 错误: ${stats.error} | 警告: ${stats.warn} | 信息: ${stats.info} | 调试: ${stats.debug}</div>
        <button onclick="logger.clearLogs(); this.closest('.debug-tab-panel').querySelector('.debug-logs-list').innerHTML = '';">清除日志</button>
        <button onclick="logger.downloadLogs();">下载日志</button>
      </div>
      <div class="debug-logs-list">
        ${logs.map(log => `
          <div class="debug-log-entry debug-log-${['debug', 'info', 'warn', 'error'][log.level]}">
            [${new Date(log.timestamp).toLocaleTimeString()}] ${log.message}
            ${log.context ? `<br><span style="color: #888">${JSON.stringify(log.context)}</span>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  private updatePerformanceTab() {
    const panel = this.debugPanel?.querySelector('#debug-performance');
    if (!panel) return;

    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const paintEntries = performance.getEntriesByType('paint');
    const memory = (performance as any).memory;

    panel.innerHTML = `
      <div class="debug-item">
        <div class="debug-key">页面加载时间:</div>
        <div class="debug-value">${navigation ? Math.round(navigation.loadEventEnd - navigation.fetchStart) : 'N/A'} ms</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">DNS解析时间:</div>
        <div class="debug-value">${navigation ? Math.round(navigation.domainLookupEnd - navigation.domainLookupStart) : 'N/A'} ms</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">TCP连接时间:</div>
        <div class="debug-value">${navigation ? Math.round(navigation.connectEnd - navigation.connectStart) : 'N/A'} ms</div>
      </div>
      ${paintEntries.map(entry => `
        <div class="debug-item">
          <div class="debug-key">${entry.name}:</div>
          <div class="debug-value">${Math.round(entry.startTime)} ms</div>
        </div>
      `).join('')}
      ${memory ? `
        <div class="debug-item">
          <div class="debug-key">内存使用:</div>
          <div class="debug-value">${Math.round(memory.usedJSHeapSize / 1024 / 1024)} MB / ${Math.round(memory.totalJSHeapSize / 1024 / 1024)} MB</div>
        </div>
      ` : ''}
    `;
  }

  private updateStorageTab() {
    const panel = this.debugPanel?.querySelector('#debug-storage');
    if (!panel) return;

    const localStorageData = { ...localStorage };
    const sessionStorageData = { ...sessionStorage };

    panel.innerHTML = `
      <div class="debug-item">
        <div class="debug-key">LocalStorage (${Object.keys(localStorageData).length} 项):</div>
        ${Object.entries(localStorageData).map(([key, value]) => `
          <div style="margin-left: 10px; margin-top: 4px;">
            <span class="debug-key">${key}:</span>
            <span class="debug-value">${typeof value === 'string' && value.length > 50 ? value.substring(0, 50) + '...' : value}</span>
          </div>
        `).join('')}
      </div>
      <div class="debug-item">
        <div class="debug-key">SessionStorage (${Object.keys(sessionStorageData).length} 项):</div>
        ${Object.entries(sessionStorageData).map(([key, value]) => `
          <div style="margin-left: 10px; margin-top: 4px;">
            <span class="debug-key">${key}:</span>
            <span class="debug-value">${typeof value === 'string' && value.length > 50 ? value.substring(0, 50) + '...' : value}</span>
          </div>
        `).join('')}
      </div>
      <div class="debug-item">
        <div class="debug-key">Cookies:</div>
        <div class="debug-value">${document.cookie || '无'}</div>
      </div>
    `;
  }

  private updateNetworkTab() {
    const panel = this.debugPanel?.querySelector('#debug-network');
    if (!panel) return;

    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    panel.innerHTML = `
      <div class="debug-item">
        <div class="debug-key">在线状态:</div>
        <div class="debug-value">${navigator.onLine ? '在线' : '离线'}</div>
      </div>
      ${connection ? `
        <div class="debug-item">
          <div class="debug-key">连接类型:</div>
          <div class="debug-value">${connection.effectiveType || 'unknown'}</div>
        </div>
        <div class="debug-item">
          <div class="debug-key">下行速度:</div>
          <div class="debug-value">${connection.downlink || 'unknown'} Mbps</div>
        </div>
        <div class="debug-item">
          <div class="debug-key">RTT:</div>
          <div class="debug-value">${connection.rtt || 'unknown'} ms</div>
        </div>
      ` : ''}
      <div class="debug-item">
        <div class="debug-key">User Agent:</div>
        <div class="debug-value" style="word-break: break-all;">${navigator.userAgent}</div>
      </div>
    `;
  }

  private updateSystemTab() {
    const panel = this.debugPanel?.querySelector('#debug-system');
    if (!panel) return;

    const debugInfo = this.getDebugInfo();

    panel.innerHTML = `
      <div class="debug-item">
        <div class="debug-key">当前URL:</div>
        <div class="debug-value" style="word-break: break-all;">${debugInfo.url}</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">屏幕分辨率:</div>
        <div class="debug-value">${debugInfo.screenResolution}</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">视口大小:</div>
        <div class="debug-value">${debugInfo.viewportSize}</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">时区:</div>
        <div class="debug-value">${Intl.DateTimeFormat().resolvedOptions().timeZone}</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">语言:</div>
        <div class="debug-value">${navigator.language}</div>
      </div>
      <div class="debug-item">
        <div class="debug-key">平台:</div>
        <div class="debug-value">${navigator.platform}</div>
      </div>
      <div class="debug-item">
        <button onclick="debugTool.exportDebugInfo();">导出调试信息</button>
        <button onclick="debugTool.clearAllData();">清除所有数据</button>
      </div>
    `;
  }

  private setupConsoleCommands() {
    // 在全局对象上暴露调试方法
    (window as any).debugTool = {
      show: () => this.show(),
      hide: () => this.hide(),
      toggle: () => this.toggle(),
      exportDebugInfo: () => this.exportDebugInfo(),
      clearAllData: () => this.clearAllData(),
      getLogs: () => logger.getLogs(),
      getDebugInfo: () => this.getDebugInfo(),
    };

    console.log('🛠️ 调试工具已加载！使用以下命令：');
    console.log('debugTool.show() - 显示调试面板');
    console.log('debugTool.toggle() - 切换调试面板');
    console.log('debugTool.exportDebugInfo() - 导出调试信息');
    console.log('或者按 Ctrl+Shift+D 或连续输入 "debug"');
  }

  private getDebugInfo(): DebugInfo {
    const connection = (navigator as any).connection;
    
    return {
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now(),
      performance: {
        navigation: performance.getEntriesByType('navigation')[0],
        paint: performance.getEntriesByType('paint'),
        memory: (performance as any).memory,
      },
      localStorage: { ...localStorage },
      sessionStorage: { ...sessionStorage },
      cookies: document.cookie,
      screenResolution: `${screen.width}x${screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      connectionType: connection?.effectiveType,
    };
  }

  public show() {
    if (this.debugPanel) {
      this.debugPanel.style.display = 'block';
      this.isVisible = true;
      this.updateContent();
    }
  }

  public hide() {
    if (this.debugPanel) {
      this.debugPanel.style.display = 'none';
      this.isVisible = false;
    }
  }

  public toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  private updateContent() {
    // 更新当前活跃标签的内容
    const activeTab = this.debugPanel?.querySelector('.debug-tab.active') as HTMLElement;
    if (activeTab) {
      const tabId = activeTab.dataset.tab;
      if (tabId) {
        this.updateTabContent(tabId);
      }
    }
  }

  public exportDebugInfo() {
    const debugInfo = this.getDebugInfo();
    const blob = new Blob([JSON.stringify(debugInfo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `debug-info-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  public clearAllData() {
    if (confirm('确定要清除所有本地数据吗？这将清除localStorage、sessionStorage和日志。')) {
      localStorage.clear();
      sessionStorage.clear();
      logger.clearLogs();
      this.updateContent();
      alert('数据已清除');
    }
  }
}

const debugTool = new DebugTool();

export default debugTool;