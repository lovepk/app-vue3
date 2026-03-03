/*
 * @Author: 王俊
 * @Date: 2026-02-09 16:45:44
 * @LastEditTime: 2026-03-03 16:43:07
 * @FilePath: /portal-v3/vite.config.ts
 * @Description:
 */
import { type ConfigEnv, type UserConfig, loadEnv, defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import UnoCSS from "unocss/vite";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { AntDesignVueResolver } from "unplugin-vue-components/resolvers";
import checker from "vite-plugin-checker";
import { resolve } from "path";

const pathSrc = resolve(__dirname, "src");

export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd());

  return {
    resolve: {
      alias: {
        "@": pathSrc,
      },
    },
    server: {
      host: "0.0.0.0",
      port: +env.VITE_APP_PORT,
      open: true,
      proxy: {
        [env.VITE_APP_COMB_PROXY]: {
          changeOrigin: true,
          target: env.VITE_APP_COMB_URL,
          secure: false,
          rewrite: (path: string) => path.replace(new RegExp("^" + env.VITE_APP_COMB_PROXY), ""),
        },
      },
    },
    plugins: [
      vue(),
      UnoCSS(),
      // 按需组件自动导入
      Components({
        resolvers: [
          // 按需导入 AntDesignVue 组件
          AntDesignVueResolver({
            // Ant Design Vue 4.x 用的是 CSS-in-JS
            importStyle: false,
          }),
        ],
        // 按需导入指定自定义组件位置(默认:src/components)
        dirs: ["src/components"],
        // 自动生成导入组件类型声明文件路径 (false:关闭自动生成)
        dts: process.argv.includes("--dts") ? "src/types/components.d.ts" : false,
        //types: [] - 这个配置会阻止 Resolver 向 dts 文件写入类型。
        types: [],
      }),
      // API 自动导入
      AutoImport({
        // 按需导入 Vue 函数，如：ref, reactive, toRef 等
        imports: ["vue", "pinia", "vue-router", "vue-i18n"],
        resolvers: [],
        eslintrc: {
          // 是否自定生成
          enabled: true,
          // eslintrc-auto-import.json 告诉 ESLint 这些自动导入的 API 是全局变量，不要报 no-undef 错误
          filepath: "./.eslintrc-auto-import.json",
          globalsPropValue: true,
        },
        // 是否支持 Vue 模板
        vueTemplate: true,
        // 自动生成导入函数类型声明文件 (false:关闭自动生成)
        dts: process.argv.includes("--dts") ? "src/types/auto-imports.d.ts" : false,
      }),
      checker({
        stylelint: {
          // Stylelint 命令（必须）
          lintCommand: 'stylelint "src/**/*.{vue,css,html}"',
          // 是否在开发时输出到终端（默认 true）
          dev: {
            logLevel: ["error", "warning"], // 显示错误和警告
          },
        },
        eslint: {
          lintCommand: "eslint src/**/*.{vue,ts,js}", // ESLint 检查命令
          useFlatConfig: true,
          dev: {
            logLevel: ["error", "warning"], // 开发环境显示的错误级别
          },
        },
        overlay: {
          position: "tr", // 浏览器遮罩层位置（top-left）
          initialIsOpen: true, // 启动时自动打开
          panelStyle: `opacity: 0.5;`,
        },
        terminal: true, // 在终端打印
        enableBuild: false, // 不需要构建时检查
      }),
    ],
  };
});
