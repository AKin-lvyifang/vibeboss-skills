# VibeBoss 官方技能

在 [VibeBoss](https://github.com/AKin-lvyifang/vibeboss) 的「开发者社区」中浏览和安装技能。欢迎通过 Issue 或 PR 改进本仓库的官方技能。自己的技能请发布到你名下的 GitHub 公开仓库，无需向本仓库提 PR。

## 发布自己的技能

1. 在「设置 → 版本控制与 issue」登录 GitHub。打开「开发者社区 → 创建 → 创建技能」，在本机项目的主会话里试用技能，满意后告诉智能体要公开发布。
2. 请智能体在项目的独立子目录中准备下列文件，写好中文和英文两份介绍。移除密钥和个人资料，核对公开文件清单后再确认。
3. 智能体调用 `vibeboss_community_publish`，`kind` 填 `skill`，`dir` 填相对项目的子目录。确认后，工具在你的 GitHub 账号下创建公开仓库，上传文件、添加版本标签和社区标记，等待自动检查。
4. 请智能体调用 `vibeboss_community_result` 查询收录结果，`kind` 填 `skill`，`repoId` 和 `version` 使用回执中的值。修改后再次发布时，提高版本号并带上原 `repoId`。

| 必备文件 | 内容 |
| --- | --- |
| `SKILL.md` | 保留技能的 `name` 和 `description`，正文说明使用方法。 |
| `market/listing.json` | `id` 为小写 GitHub 用户名、英文点和技能短名，`version` 从 `1.0.0` 开始，`category` 使用已有分类编号。联网时用 `hosts` 列出域名。名称填 `name.zh`、`name.en`，一句话介绍填 `summary.zh`、`summary.en`。 |
| `market/about.md`、`market/about.en.md` | 分别写中文和英文详细说明。 |
| `LICENSE` | MIT 或 Apache-2.0 许可证全文。 |

「VibeBoss」的名称和图标不在 MIT 许可范围内，见[名称与品牌说明](https://github.com/AKin-lvyifang/vibeboss/blob/main/TRADEMARK.md)。

---

## Publish your own skill

Browse and install skills in the [VibeBoss](https://github.com/AKin-lvyifang/vibeboss) Developer community. Issues and pull requests for official skills are welcome here. Publish your own skill in a public GitHub repository under your account. No pull request to this repository is needed.

1. Sign in to GitHub under **Settings → Source control & issues**. Choose **Developer community → Create → Create skill**. Try the skill in a local project's main conversation, then ask the agent to publish it publicly.
2. Ask the agent to prepare the files below in a separate project subfolder and write both Chinese and English copy. Remove secrets and personal information. Review the file list before confirming.
3. The agent calls `vibeboss_community_publish` with `kind` set to `skill` and `dir` set to the project-relative subfolder. Once you confirm, the tool creates a public repository under your GitHub account, uploads the files and adds a version tag and a community topic for automated checks.
4. Ask the agent to check the listing status by calling `vibeboss_community_result` with `kind` set to `skill` and the returned `repoId` and `version`. For updates or fixes, increase the version and reuse the original `repoId`.

| Required files | Contents |
| --- | --- |
| `SKILL.md` | Keep the skill's `name` and `description`. Explain how to use it in the body. |
| `market/listing.json` | Set `id` to your lowercase GitHub username, a dot and the skill's short name. Start `version` at `1.0.0` and use an existing category ID for `category`. List network domains in `hosts` if needed. Provide `name.zh` and `name.en` for the display name and `summary.zh` and `summary.en` for the one-line summary. |
| `market/about.md`, `market/about.en.md` | Write the full description in Chinese and English, respectively. |
| `LICENSE` | Full MIT or Apache-2.0 license text. |
