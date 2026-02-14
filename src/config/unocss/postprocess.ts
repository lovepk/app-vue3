/*
 * @Author: 王俊
 * @Date: 2026-02-12 11:31:36
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-12 13:29:53
 * @FilePath: /portal-v3/src/config/unocss/postprocess.ts
 * @Description: 对生成的工具类的属性进行后处理
 */
import type { CSSEntries, UtilObject } from "unocss";

export default function postprocess(util: UtilObject) {
  /**
    * UtilObject的格式 
      * {
        selector: '.wh-full',
        entries: [ [ 'width', '100%' ] ],
        parent: undefined,
        layer: undefined,
        sort: undefined,
        noMerge: undefined
      }
  */

  if (!util.entries) return util;

  // 方向属性完整映射
  const map: Record<string, string> = {
      "margin-left": "margin-inline-start",
      "margin-right": "margin-inline-end",
      "margin-top": "margin-block-start",
      "margin-bottom": "margin-block-end",
      "padding-left": "padding-inline-start",
      "padding-right": "padding-inline-end",
      "padding-top": "padding-block-start",
      "padding-bottom": "padding-block-end",
      "border-left": "border-inline-start",
      "border-right": "border-inline-end",
      "border-top": "border-block-start",
      "border-bottom": "border-block-end",
      left: "inset-inline-start",
      right: "inset-inline-end",
      top: "inset-block-start",
      bottom: "inset-block-end",
      "float: left": "float: inline-start",
      "float: right": "float: inline-end",
      "clear: left": "clear: inline-start",
      "clear: right": "clear: inline-end",
      "border-left-width": "border-inline-start-width",
      "border-right-width": "border-inline-end-width",
      "border-left-color": "border-inline-start-color",
      "border-right-color": "border-inline-end-color",
      "border-left-style": "border-inline-start-style",
      "border-right-style": "border-inline-end-style",
      "border-top-width": "border-block-start-width",
      "border-bottom-width": "border-block-end-width",
    },
    // 为每个物理属性添加对应的逻辑属性
    newEntries: CSSEntries = [];
  util.entries.forEach(([key, value]) => {
    // 添加物理属性（保持兼容）
    newEntries.push([key, value]);

    // 添加逻辑属性（实现RTL）
    if (map[key]) {
      newEntries.push([map[key], value]);
    }

    // 处理text-align
    if (key === "text-align") {
      if (value === "left") {
        newEntries.push(["text-align", "start"]);
      } else if (value === "right") {
        newEntries.push(["text-align", "end"]);
      }
    }
  });

  util.entries = newEntries;
  return util;
}
