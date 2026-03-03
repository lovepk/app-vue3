import fs from "fs";
import { execSync } from "child_process";

// 获取提交信息文件路径
const commitFile = process.argv[2];
if (!commitFile) {
  console.error("❌ 没有提供提交信息文件");
  process.exit(1);
}

// 读取提交信息文件内容
const fileContent = fs.readFileSync(commitFile, "utf-8");

// 去除提交信息中的注释和空行（类似 grep -v '^\s*#' 和 grep -v '^\s*$'）
const msgWithoutComment = fileContent
  .split("\n")
  .filter((line) => !line.match(/^\s*#/) && !line.match(/^\s*$/))
  .join("\n");

// 如果没有提交信息
if (!msgWithoutComment) {
  console.log("提交信息为空或只有注释。提交信息未修改。");
  process.exit(0); // 根据 shell 脚本，空信息时不退出
}

console.log(`📝 提交信息: "${msgWithoutComment}"`);

// 第一步：运行 commitlint 校验
try {
  execSync(`echo "${msgWithoutComment}" | npx --no-install commitlint`, {
    stdio: "pipe",
    encoding: "utf-8",
  });
  console.log("✅ commitlint 校验通过");
} catch (error: any) {
  console.error("\n❌ 提交信息格式不符合规范");
  console.error("标准格式: <type>(<scope>): <subject>");
  console.error("示例:");
  console.error("  feat: 添加新功能");
  console.error("  fix(user): 修复用户登录问题");
  console.error("  docs: 更新文档");
  console.error("\n可用类型: feat|fix|docs|style|refactor|perf|test|chore|revert");

  if (error.stdout) {
    console.error("\n详细错误:");
    console.error(error.stdout);
  }
  process.exit(1);
}

// 第二步：从分支名提取 JIRA ID（必须位于分支名末尾）
try {
  // 获取当前分支名
  const branchName = execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf-8" }).trim();

  // 从分支名称的末尾提取 JIRA ID（格式如 ABC-123 或类似）
  // 使用正则表达式匹配末尾的 [A-Z0-9]+-[0-9]+
  const jiraMatch = branchName.match(/([A-Z0-9]+-[0-9]+)$/);

  if (jiraMatch) {
    const jiraId = jiraMatch[1];

    // 检查提交信息中是否已包含该 JIRA ID（避免重复）
    if (!msgWithoutComment.includes(jiraId)) {
      // 根据 shell 脚本格式：将 JIRA ID 添加到提交信息中，用连字符连接
      // 原格式：echo "$MSG_WITHOUT_COMMENT-$JIRA_ID" > "$COMMIT_FILE"
      const newCommitMsg = `${msgWithoutComment}-${jiraId}`;

      // 构建完整的文件内容（保留注释行）
      const comments = fileContent.split("\n").filter((line) => line.match(/^\s*#/));

      const newContent = [
        newCommitMsg,
        ...comments.map((line) => line), // 保留注释行
      ].join("\n");

      fs.writeFileSync(commitFile, newContent);
      console.log(
        `✅ 在当前分支名称末尾匹配到 JIRA ID '${jiraId}'，已添加到提交信息后（使用连字符连接）。`
      );
    } else {
      console.log(`✅ JIRA ID '${jiraId}' 已存在于提交信息中`);
    }
  } else {
    // 根据 shell 脚本：未找到 JIRA ID 时，保留原始提交信息并给出提示
    console.log(`⚠️ 未能在当前分支名称 '${branchName}' 的末尾找到 JIRA ID。提交信息未修改。`);
    console.log("   分支命名建议: 以 JIRA ID 结尾，如 feat-260203-v26-4-title-EVOCLOUD-46114");
    // process.exit(1);
  }
} catch (error: any) {
  console.error("❌ 处理 JIRA ID 时出错:", error.message);
  process.exit(1);
}

console.log("🎉 提交信息处理完成");
process.exit(0);
