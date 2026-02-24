/** @type {import('stylelint').Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-recommended-vue"],
  overrides: [
    {
      files: ["index.html"],
      customSyntax: "postcss-html",
    },
  ],
  rules: {
    // 关闭 no-empty-source 规则
    "no-empty-source": null,
  },
};
