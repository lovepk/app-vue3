/*
 * @Author: 王俊
 * @Date: 2026-02-10 09:20:39
 * @LastEditTime: 2026-02-12 15:02:42
 * @FilePath: /portal-v3/src/config/unocss/theme.ts
 * @Description: 主题
 */
// 颜色
export const colors = {
  // 主色系
  main: {
    1: "#f0fcff",
    2: "#c9f3ff",
    3: "#a1e6ff",
    4: "#78d6ff",
    5: "#4fc4ff",
    DEFAULT: "#24a8f2",
    6: "#1483cc",
    7: "#0862a6",
    8: "#004480",
    9: "#002d59",
  },

  // 橘黄色
  orange: {
    1: "#fffaf0",
    2: "#fff5e3",
    3: "#ffe3ba",
    4: "#ffcf91",
    5: "#ffb969",
    DEFAULT: "#ff9f3f",
    6: "#d97c2b",
    7: "#b35d1b",
    8: "#8c410e",
    9: "#662b09",
  },

  // 钴蓝
  blue: {
    1: "#f0f9ff",
    2: "#e0f2ff",
    3: "#b8deff",
    4: "#8fc7ff",
    5: "#61a5f2",
    DEFAULT: "#3783e6",
    6: "#2462bf",
    7: "#154699",
    8: "#0a2d73",
    9: "#061b4d",
  },

  // 绿色
  danger: {
    1: "#e3fcf0",
    2: "#a5f0ce",
    3: "#78e3b7",
    4: "#4fd6a2",
    5: "#2ac992",
    DEFAULT: "#0abd83",
    6: "#00966c",
    7: "#007054",
    8: "#004a3a",
    9: "#00241d",
  },

  // 红色
  red: {
    1: "#fff1f0",
    2: "#ffdfde",
    3: "#ffb5b5",
    4: "#ff8c90",
    5: "#f55f69",
    DEFAULT: "#e83648",
    6: "#c22338",
    7: "#9c142b",
    8: "#75091f",
    9: "#4f0617",
  },

  // 灰色（文字）
  gray: {
    1: "#F4F4F5",
    2: "#E9EAEA",
    3: "#D5D5D6",
    4: "#BFC0C1",
    5: "#ABACAD",
    DEFAULT: "#959699",
    6: "#808285",
    7: "#6B6D70",
    8: "#56595C",
    9: "#2C2F33",
  },
};

// 导出供 Antd 使用
export const antdThemeConfig = {
  token: {
    colorPrimary: colors.main.DEFAULT,
  },
};

export default {
  colors,
};
