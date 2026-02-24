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

// 分离注释行和实际提交信息
const lines = fileContent.split("\n");
const comments = lines.filter((line: any) => line.startsWith("#"));
const commitLines = lines.filter((line: any) => !line.startsWith("#"));

// 获取实际的提交信息（第一行）
const commitMsg = commitLines[0]?.trim() || "";

// 如果没有提交信息
if (!commitMsg) {
  console.error("❌ 提交信息不能为空");
  process.exit(1);
}

console.log(`📝 提交信息: "${commitMsg}"`);

// 第一步：运行 commitlint 校验
try {
  // 使用 commitlint 校验提交信息
  execSync(`echo "${commitMsg}" | npx --no-install commitlint`, {
    stdio: "pipe",
    encoding: "utf-8",
  });
  console.log("✅ commitlint 校验通过");
} catch (error: any) {
  // commitlint 校验失败
  console.error("\n❌ 提交信息格式不符合规范");
  console.error("标准格式: <type>(<scope>): <subject>");
  console.error("示例:");
  console.error("  feat: 添加新功能");
  console.error("  fix(user): 修复用户登录问题");
  console.error("  docs: 更新文档");
  console.error("\n可用类型: feat|fix|docs|style|refactor|perf|test|chore|revert");

  // 输出 commitlint 的具体错误信息
  if (error.stdout) {
    console.error("\n详细错误:");
    console.error(error.stdout);
  }
  process.exit(1);
}

// 第二步：校验通过后，添加 JIRA ID
try {
  // 获取当前分支名
  const branchName = execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf-8" }).trim();

  // 提取 JIRA ID（如 FEAT-123, BUG-456, PROJ-1234）
  const jiraMatch = branchName.match(/([A-Z0-9]+-\d+)/);

  if (jiraMatch) {
    const jiraId = jiraMatch[1];

    // 检查提交信息中是否已有 JIRA ID（避免重复添加）
    if (!commitMsg.includes(jiraId)) {
      // 构建新的提交信息：JIRA ID + 原提交信息
      const newCommitMsg = `${jiraId} ${commitMsg}`;

      // 重新构建完整的提交信息文件内容
      // 保留多行提交信息的其余部分和注释
      const newContent = [
        newCommitMsg,
        ...commitLines.slice(1), // 保留多行提交信息的其余行
        ...comments, // 保留 Git 自动生成的注释
      ].join("\n");

      // 写入文件
      fs.writeFileSync(commitFile, newContent);
      console.log(`✅ 已自动添加 JIRA ID: ${jiraId}`);
    } else {
      console.log("✅ JIRA ID 已存在于提交信息中");
    }
  } else {
    console.log("⚠️ 当前分支名中未找到 JIRA ID");
    console.log(`   当前分支: ${branchName}`);
    console.log("   建议分支命名格式: feature/PROJ-123-description");
  }
} catch (error: any) {
  console.error("❌ 处理 JIRA ID 时出错:", error.message);
  process.exit(1);
}

console.log("🎉 提交信息处理完成");
process.exit(0);
