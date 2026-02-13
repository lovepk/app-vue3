/*
 * @Author: 王俊
 * @Date: 2026-02-09 17:52:49
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-12 13:54:01
 * @FilePath: /portal-v3/uno.config.ts
 * @Description: UnoCSS 配置文件
 */
import {
  defineConfig,
  presetIcons,
  presetWind3,
  transformerDirectives,
  transformerVariantGroup,
} from "unocss";
import presetRemToPx from "@unocss/preset-rem-to-px";
import fs from "fs";
import { FileSystemIconLoader } from "@iconify/utils/lib/loader/node-loaders";
import unocssConfig from "./src/config/unocss/index";

const { theme, rules, shortcuts, postprocess } = unocssConfig;

// 本地SVG图标目录
const iconsDir = "./src/assets/icons";

// 读取本地 SVG 目录，自动生成 safelist
const generateSvgSafeList = () => {
  try {
    return fs
      .readdirSync(iconsDir)
      .filter((file) => file.endsWith(".svg"))
      .map((file) => `i-svg:${file.replace(".svg", "")}`);
  } catch (error) {
    console.error("无法读取图标目录:", error);
    return [];
  }
};

const cwd = process.cwd();
export default defineConfig({
  // 会触发配置重载的文件列表
  configDeps: [
    `${cwd}/src/config/unocss/index.ts`,
    `${cwd}/src/config/unocss/rules.ts`,
    `${cwd}/src/config/unocss/shortcuts.ts`,
    `${cwd}/src/config/unocss/theme.ts`,
    `${cwd}/src/config/unocss/postprocess.ts`,
  ],
  // 预设配置
  presets: [
    // UnoCSS 默认预设
    presetWind3({
      // 精确控制生成的选择器格式
      // dark: 'class' // 生成: .dark .dark\:xxx
      // dark: 'media' // 生成: @media (prefers-color-scheme: dark) { ... }
      dark: "class",
    }),
    // 默认 1 => 0.25rem => (0.25 * 16)px
    // 设置 1 => 1px。 1 => 0.25rem => (0.25 * 4)px
    // baseFontSize 默认是16，修改为4
    presetRemToPx({
      baseFontSize: 4,
    }),

    // 图标预设
    presetIcons({
      // 额外属性
      extraProperties: {
        display: "inline-block",
        width: "1em",
        height: "1em",
      },
      // 图表集合
      collections: {
        // svg 是图标集合名称，使用 `i-cil:图标名` 调用
        cil: FileSystemIconLoader(iconsDir, (svg: any) => {
          // 如果 `fill` 没有定义，则添加 `fill="currentColor"`
          return svg.includes('fill="') ? svg : svg.replace(/^<svg /, '<svg fill="currentColor" ');
        }),
      },
    }),
  ],

  // 主题配置。定义 样式值（颜色值、间距值、字体大小等）
  theme,

  // 自定义规则 定义这个东西是什么样式，定义原子类。rules依赖theme，没有theme就无法在主题中统一修改
  rules,

  // 对生成的工具对象进行后处理
  postprocess,

  // 快捷方式 定义类名组合
  shortcuts,

  // 转换器 UnoCSS 的"预处理器"和"语法糖编译器"
  transformers: [
    // @apply 指令转换
    transformerDirectives({
      enforce: "pre", // 预先处理
    }),
    // 变体分组：hover:(bg-blue text-white)
    transformerVariantGroup(),
  ],

  // 安全列表（确保动态类名被生成）
  safelist: [...generateSvgSafeList()],

  // 内容扫描配置（优化构建性能）
  content: {
    pipeline: {
      include: [
        // 只扫描src下的vue文件，并且扫描的是使用类名的地方
        "src/**/*.vue",
      ],
      exclude: [],
    },
  },
});
