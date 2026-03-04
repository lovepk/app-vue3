import { InternalAxiosRequestConfig } from "axios";

interface RequestConfig extends InternalAxiosRequestConfig {
  requestKey?: string;
}

export interface RequestInfo {
  controller: AbortController; // 用于取消请求
  config: RequestConfig; // 原始请求配置
}

/**
 * 请求管理工具
 */
export class RequestManager {
  // 键: 请求标识, 值: AbortController实例
  private pendingRequests: Map<string, RequestInfo>;

  constructor() {
    this.pendingRequests = new Map<string, RequestInfo>();
  }

  /**
   * 生成请求的唯一标识
   * @param config 请求配置
   * @returns 请求的唯一键
   */
  private generateRequestKey(config: RequestConfig): string {
    const { method, url, params, data } = config;
    return `${method || ""}-${url || ""}-${JSON.stringify(params || {})}-${JSON.stringify(data || {})}`;
  }

  /**
   * 添加请求，如果是重复的则取消旧的
   * @param config 请求配置
   * @returns 处理后的请求配置
   */
  public add(config: RequestConfig): RequestConfig {
    const key = this.generateRequestKey(config);

    // 如果存在相同的请求，取消旧的
    if (this.pendingRequests.has(key)) {
      const oldRequestInfo = this.pendingRequests.get(key);
      if (oldRequestInfo) {
        const { controller } = oldRequestInfo;
        controller.abort(); // 取消旧请求
        console.warn("取消重复请求:", key);
      }
    }

    // 创建新的 requestInfo
    const controller = new AbortController();
    config.signal = controller.signal;
    config.requestKey = key;
    const newRequestInfo: RequestInfo = {
      controller,
      config,
    };

    // 存入 Map，用 key 作为标识
    this.pendingRequests.set(key, newRequestInfo);

    return config;
  }

  /**
   * 请求完成后移除
   * @param config 请求配置
   */
  public remove(config: RequestConfig): void {
    if (config.requestKey) {
      this.pendingRequests.delete(config.requestKey);
    }
  }

  /**
   * 取消所有请求
   */
  public cancelAll(): void {
    this.pendingRequests.forEach((requestInfo) => requestInfo.controller.abort());
    this.pendingRequests.clear();
  }

  public getPendingRequests(): ReadonlyMap<string, RequestInfo> {
    return new Map(this.pendingRequests);
  }

  /**
   * 根据请求键取消特定请求
   * @param requestKey 请求键
   */
  public cancelRequest(requestKey: string): void {
    const requestInfo = this.pendingRequests.get(requestKey);
    if (requestInfo) {
      requestInfo.controller.abort();
      this.pendingRequests.delete(requestKey);
    }
  }
}
