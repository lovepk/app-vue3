/*
 * @Author: 王俊
 * @Date: 2026-02-10 10:54:12
 * @LastEditTime: 2026-02-11 15:04:07
 * @FilePath: /portal-v3/src/config/unocss/shortcuts.ts
 * @Description: 快捷方式
 */
import type { Shortcut } from "unocss";

const shortcuts: Shortcut[] = [
  // 布局类
  ["flex-center", "flex ijustify-center tems-center"],
  ["flex-x-center", "flex justify-center"],
  ["flex-y-center", "flex items-center"],
  ["flex-x-start", "flex items-center justify-start"],
  ["flex-x-between", "flex items-center justify-between"],
  ["flex-x-end", "flex items-center justify-end"],

  // 尺寸类
  ["wh-full", "w-full h-full"],
];

export default shortcuts;
