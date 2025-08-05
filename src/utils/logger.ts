/**
 * 前端日志工具类
 * 提供分级日志记录、本地存储、远程上报等功能
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  url: string;
  userAgent: string;
  userId?: string;
  context?: any;
  stack?: string;
}

class Logger {
  private level: LogLevel = LogLevel.INFO;
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;
  private apiEndpoint?: string;
  private userId?: string;
  private enableConsole: boolean = true;
  private enableStorage: boolean = true;
  private enableRemote: boolean = false;

  constructor(config?: {
    level?: LogLevel;
    maxLogs?: number;
    apiEndpoint?: string;
    userId?: string;
    enableConsole?: boolean;
    enableStorage?: boolean;
    enableRemote?: boolean;
  }) {
    if (config) {
      this.level = config.level ?? this.level;
      this.maxLogs = config.maxLogs ?? this.maxLogs;
      this.apiEndpoint = config.apiEndpoint;
      this.userId = config.userId;
      this.enableConsole = config.enableConsole ?? this.enableConsole;
      this.enableStorage = config.enableStorage ?? this.enableStorage;
      this.enableRemote = config.enableRemote ?? this.enableRemote;
    }

    // 从本地存储恢复日志
    this.loadLogsFromStorage();
  }

  private createLogEntry(level: LogLevel, message: string, context?: any, error?: Error): LogEntry {
    return {
      level,
      message,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.userId,
      context,
      stack: error?.stack,
    };
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.level;
  }

  private addLog(entry: LogEntry) {
    this.logs.push(entry);
    
    // 限制日志数量
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // 输出到控制台
    if (this.enableConsole) {
      this.logToConsole(entry);
    }

    // 保存到本地存储
    if (this.enableStorage) {
      this.saveLogsToStorage();
    }

    // 发送到远程服务器
    if (this.enableRemote && this.apiEndpoint) {
      this.sendLogToRemote(entry);
    }
  }

  private logToConsole(entry: LogEntry) {
    const timestamp = new Date(entry.timestamp).toISOString();
    const prefix = `[${timestamp}] [${LogLevel[entry.level]}]`;
    
    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(prefix, entry.message, entry.context);
        break;
      case LogLevel.INFO:
        console.info(prefix, entry.message, entry.context);
        break;
      case LogLevel.WARN:
        console.warn(prefix, entry.message, entry.context);
        break;
      case LogLevel.ERROR:
        console.error(prefix, entry.message, entry.context, entry.stack);
        break;
    }
  }

  private saveLogsToStorage() {
    try {
      // 只保存最近的日志到localStorage
      const recentLogs = this.logs.slice(-100);
      localStorage.setItem('app_logs', JSON.stringify(recentLogs));
    } catch (error) {
      console.warn('Failed to save logs to localStorage:', error);
    }
  }

  private loadLogsFromStorage() {
    try {
      const savedLogs = localStorage.getItem('app_logs');
      if (savedLogs) {
        this.logs = JSON.parse(savedLogs);
      }
    } catch (error) {
      console.warn('Failed to load logs from localStorage:', error);
    }
  }

  private async sendLogToRemote(entry: LogEntry) {
    try {
      await fetch(`${this.apiEndpoint}/api/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      });
    } catch (error) {
      console.warn('Failed to send log to remote:', error);
    }
  }

  // 公共日志方法
  public debug(message: string, context?: any) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const entry = this.createLogEntry(LogLevel.DEBUG, message, context);
      this.addLog(entry);
    }
  }

  public info(message: string, context?: any) {
    if (this.shouldLog(LogLevel.INFO)) {
      const entry = this.createLogEntry(LogLevel.INFO, message, context);
      this.addLog(entry);
    }
  }

  public warn(message: string, context?: any) {
    if (this.shouldLog(LogLevel.WARN)) {
      const entry = this.createLogEntry(LogLevel.WARN, message, context);
      this.addLog(entry);
    }
  }

  public error(message: string, error?: Error, context?: any) {
    if (this.shouldLog(LogLevel.ERROR)) {
      const entry = this.createLogEntry(LogLevel.ERROR, message, context, error);
      this.addLog(entry);
    }
  }

  // 配置方法
  public setLevel(level: LogLevel) {
    this.level = level;
  }

  public setUserId(userId: string) {
    this.userId = userId;
  }

  public setApiEndpoint(endpoint: string) {
    this.apiEndpoint = endpoint;
    this.enableRemote = true;
  }

  // 获取日志
  public getLogs(level?: LogLevel): LogEntry[] {
    if (level !== undefined) {
      return this.logs.filter(log => log.level >= level);
    }
    return [...this.logs];
  }

  // 清除日志
  public clearLogs() {
    this.logs = [];
    localStorage.removeItem('app_logs');
  }

  // 导出日志
  public exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  // 下载日志文件
  public downloadLogs() {
    const logs = this.exportLogs();
    const blob = new Blob([logs], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `app-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 统计信息
  public getStats() {
    const stats = {
      total: this.logs.length,
      debug: 0,
      info: 0,
      warn: 0,
      error: 0,
    };

    this.logs.forEach(log => {
      switch (log.level) {
        case LogLevel.DEBUG:
          stats.debug++;
          break;
        case LogLevel.INFO:
          stats.info++;
          break;
        case LogLevel.WARN:
          stats.warn++;
          break;
        case LogLevel.ERROR:
          stats.error++;
          break;
      }
    });

    return stats;
  }
}

// 创建全局日志实例
const logger = new Logger({
  level: import.meta.env.DEV ? LogLevel.DEBUG : LogLevel.INFO,
  enableConsole: true,
  enableStorage: true,
  enableRemote: !import.meta.env.DEV,
});

export default logger;
export { Logger, LogLevel };