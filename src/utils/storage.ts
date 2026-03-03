import { STORAGE_KEYS, APP_PREFIX } from "@/constants";
import { StorageType } from "@/enums/storage";

/**
 * 存储工具类
 *
 * @description
 * 提供 localStorage 和 sessionStorage 的统一操作接口
 * 支持自动 JSON 序列化/反序列化
 *
 */
export class Storage {
  /**
   * 存储数据到 localStorage
   */
  static set(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /**
   * 从 localStorage 获取数据
   */
  static get<T>(key: string, defaultValue?: T): T {
    const value = localStorage.getItem(key);
    if (!value) return defaultValue as T;

    try {
      return JSON.parse(value);
    } catch {
      // 如果解析失败，返回原始字符串
      return value as unknown as T;
    }
  }

  /**
   * 从 localStorage 删除数据
   */
  static remove(key: string): void {
    localStorage.removeItem(key);
  }

  // ==================== sessionStorage 操作 ====================

  /**
   * 存储数据到 sessionStorage
   */
  static sessionSet(key: string, value: any): void {
    sessionStorage.setItem(key, JSON.stringify(value));
  }

  /**
   * 从 sessionStorage 获取数据
   */
  static sessionGet<T>(key: string, defaultValue?: T): T {
    const value = sessionStorage.getItem(key);
    if (!value) return defaultValue as T;

    try {
      return JSON.parse(value);
    } catch {
      // 如果解析失败，返回原始字符串
      return value as unknown as T;
    }
  }

  /**
   * 从 sessionStorage 删除数据
   */
  static sessionRemove(key: string): void {
    sessionStorage.removeItem(key);
  }

  // ==================== 批量操作 ====================

  /**
   * 同时从 localStorage 和 sessionStorage 删除指定的键
   */
  static removeBoth(key: string): void {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }

  /**
   * 批量删除存储（可指定存储类型）
   */
  static removeMultiple(keys: string[], type: StorageType = StorageType.BOTH): void {
    keys.forEach((key) => {
      if (type === StorageType.LOCAL || type === StorageType.BOTH) {
        localStorage.removeItem(key);
      }
      if (type === StorageType.SESSION || type === StorageType.BOTH) {
        sessionStorage.removeItem(key);
      }
    });
  }

  /**
   * 删除指定前缀的存储
   *
   * @example
   * ```ts
   * // 只删除 localStorage 中认证相关的存储
   * Storage.removeByPrefix('cil:auth:', StorageType.LOCAL);
   *
   * // 只删除 sessionStorage 中认证相关的存储
   * Storage.removeByPrefix('cil:auth:', StorageType.SESSION);
   *
   * // 删除两种存储中认证相关的存储（默认）
   * Storage.removeByPrefix('cil:auth:');
   * ```
   */
  static removeByPrefix(prefix: string, type: StorageType = StorageType.BOTH): void {
    if (type === StorageType.LOCAL || type === StorageType.BOTH) {
      const localKeys = Object.keys(localStorage).filter((key) => key.startsWith(prefix));
      localKeys.forEach((key) => localStorage.removeItem(key));
    }

    if (type === StorageType.SESSION || type === StorageType.BOTH) {
      const sessionKeys = Object.keys(sessionStorage).filter((key) => key.startsWith(prefix));
      sessionKeys.forEach((key) => sessionStorage.removeItem(key));
    }
  }

  /**
   * 删除所有项目相关的存储
   *
   * @description
   * 删除所有以 APP_PREFIX 开头的存储项
   */
  static removeAllAppPrefix(type: StorageType = StorageType.BOTH): void {
    this.removeByPrefix(`${APP_PREFIX}:`, type);
  }

  /**
   * 获取所有项目相关的存储键
   */
  static getStorageKeys(): string[] {
    return Object.values(STORAGE_KEYS);
  }
}
