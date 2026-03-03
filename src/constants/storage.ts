/**
 * 应用存储前缀
 */
export const APP_PREFIX = "cil";

/**
 * 存储键名常量
 *
 * @description
 * 统一管理所有 localStorage/sessionStorage 的键名
 * 命名规则：{APP_PREFIX}:{分类}:{具体名称}
 */
export const STORAGE_KEYS = {
  // ===== 认证相关 =====
  ACCESS_TOKEN: `${APP_PREFIX}:auth:access_token`,
  REMEMBER_ME: `${APP_PREFIX}:auth:remember_me`,

  // ===== UI 设置 =====
  THEME: `${APP_PREFIX}:ui:theme`,
  THEME_COLOR: `${APP_PREFIX}:ui:theme_color`,

  // ===== 应用状态 =====
  LANGUAGE: `${APP_PREFIX}:app:language`,
} as const;

/**
 * 存储键名联合类型
 * 例："cil:auth:access_token" | "cil:ui:theme" | "cil:ui:theme_color" | "cil:app:language"
 */
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
