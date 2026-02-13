/*
 * @Author: 王俊
 * @Date: 2026-02-13 10:39:25
 * @LastEditors: 王俊
 * @LastEditTime: 2026-02-13 11:21:45
 * @FilePath: /portal-v3/gen-ant-types.ts
 * @Description: 自动生成ant-design-vue组件的类型声明文件，目的是支持编辑器输入a-的时候能提示自动补全
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname);
const antdTypesPath = path.resolve(projectRoot, "node_modules/ant-design-vue/typings/global.d.ts");

// 读取官方类型文件
const content = fs.readFileSync(antdTypesPath, "utf-8");

// 正则匹配所有 Axxx 组件
const regex = /(A[A-Z][a-zA-Z]+): typeof import\(['"]ant-design-vue['"]\)\[['"]([^'"]+)['"]\]/g;
const components = [];
let match;

while ((match = regex.exec(content)) !== null) {
  const [_, typeName, importName] = match;

  // AAffix -> 去掉第一个A -> Affix -> affix (整个转小写)
  // 然后在每个大写字母前加连字符，但不要在开头加
  let kebabName = typeName
    .slice(1) // 去掉开头的A
    .replace(/([A-Z])/g, "-$1") // 大写字母前加-
    .toLowerCase(); // 全部转小写

  // 去掉开头的-（如果有）
  if (kebabName.startsWith("-")) {
    kebabName = kebabName.slice(1);
  }

  const tagName = `a-${kebabName}`;

  components.push(`    '${tagName}': typeof import('ant-design-vue')['${importName}'];`);
}

// 确保目录存在
const outDir = path.resolve(__dirname, "src/types");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// 生成文件内容
const output = `/* eslint-disable */
// 自动生成 Ant Design Vue 组件类型 - 请勿手动修改
// 生成时间: ${new Date().toLocaleString()}
// 组件数量: ${components.length}
import type { GlobalComponents as AntdGlobalComponents } from 'ant-design-vue';
declare module 'vue' {
  export interface GlobalComponents {
${components.join("\n")}
  }
}
`;

// 直接覆盖写入
const outFile = path.resolve(outDir, "antd-components.d.ts");
fs.writeFileSync(outFile, output);

console.log(`✅ 生成成功！`);
console.log(`📁 文件位置: ${outFile}`);
