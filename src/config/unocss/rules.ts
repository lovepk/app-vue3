/*
 * @Author: 王俊
 * @Date: 2026-02-10 10:56:31
 * @LastEditTime: 2026-02-11 15:18:21
 * @FilePath: /portal-v3/src/config/unocss/rules.ts
 * @Description: 扩展 UnoCSS 功能 创建项目特有样式 支持复杂的设计需求
 */
import type { Rule } from "unocss";

const rules: Rule[] = [
  [
    /^bg-stripes(-(primary|secondary|success|warning|error))?(-(horizontal|vertical|45|135))?$/,
    ([, , color = "default", , direction = "45"]) => {
      // 使用 Record 类型
      const colors: Record<string, string> = {
          default: "rgba(0, 0, 0, 0.05)",
          primary: "rgba(59, 130, 246, 0.1)",
          secondary: "rgba(107, 114, 128, 0.1)",
          success: "rgba(34, 197, 94, 0.1)",
          warning: "rgba(245, 158, 11, 0.1)",
          error: "rgba(239, 68, 68, 0.1)",
        },
        directions: Record<string, string> = {
          horizontal: "90deg",
          vertical: "0deg",
          "45": "45deg",
          "135": "135deg",
        },
        stripeColor = colors[color] || colors.default,
        stripeAngle = directions[direction] || "45deg";

      return {
        "background-image": `linear-gradient(${stripeAngle}, 
          transparent 25%, 
          ${stripeColor} 25%, 
          ${stripeColor} 50%, 
          transparent 50%, 
          transparent 75%, 
          ${stripeColor} 75%, 
          ${stripeColor})`,
        "background-size": "20px 20px",
        "background-repeat": "repeat",
      };
    },
  ],
];

export default rules;
