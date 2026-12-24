# ictrek.app

GARM 的 VOS 交付定义。

## 目录

| 路径 | 用途 |
| --- | --- |
| `src/` | 安装包内容源，含 manifest、Compose、配置、路由与文档 |
| `src/garm/base-path` | 应用公共路径前缀，构建与打包共用 |
| `src/garm/config.toml.tpl` | 运行配置模板，由入口脚本渲染 |
| `scripts/version.sh` | 生成版本串与镜像 tag |
| `scripts/git-sha.sh` | 生成合法 SemVer 的短 SHA |
| `scripts/image-ref.sh` | 生成本地镜像引用，带架构前缀 |
| `scripts/build_image.sh` | 在对应架构的构建机上构建并推送单架构镜像 |
| `scripts/build_runner_image.sh` | 构建并推送 `garm-runner` 镜像（V-Scheduler 节点上的 runner） |
| `scripts/package.sh` | 生成 pull 安装包 |
| `scripts/feishu_sheet.py` | 把镜像 tag 写入 VOS 发布表 |
| `scripts/release.sh` | 本地发布入口 |
| `dist/` | 构建产物，不提交 |

## 版本号

```text
<上游版本>-<DATE>.<N>.<GITSHA>
```

示例 `0.2.1-20261109.1.158fe569`。

- `<上游版本>`：HEAD 上最近的稳定上游 tag，去掉 `v`。
- `<DATE>`：`Asia/Shanghai` 的 `YYYYMMDD`。
- `<N>`：远端同名日期 tag 的最大序号加一。
- `<GITSHA>`：8 位起，遇前导零加长。

## 构建和发布

在本地选定已提交的版本，并将源码同步到 AMD64 和 ARM64 构建机。然后分别运行：

```bash
./ictrek.app/scripts/build_image.sh --target amd --version <版本>
./ictrek.app/scripts/build_image.sh --target arm --version <版本>
```

镜像分别使用 `amd_v<版本>` 和 `arm_v<版本>` tag，tag 内的连字符替换为下划线。脚本在推送前检查镜像架构和容器入口。推送成功后将 tag 分别写入飞书发布表 `AMD_with_cuda` 和 `ARM_without_cuda` 的 `garm` 列。写表凭据来自 `~/.feishu.json` 或 `FEISHU_CONFIG_FILE`。

`--no-push` 只构建和验证本机镜像。`--no-feishu` 跳过写表，供单独维护镜像使用。可通过 `APK_MIRROR`、`NPM_REGISTRY`、`GITHUB_PROXY` 调整构建源。

`garm-runner` 镜像不随 garm 发版，单独构建。它只在 `contrib/garm-provider-vscheduler/runner-image/` 或底包版本变化时需要重建，写飞书表由发布流程另行决定。

```bash
./ictrek.app/scripts/build_runner_image.sh --target arm --version 6.0.1
```

tag 是 `<amd|arm>_v<底包版本>_<内容哈希8位>`，例如 `arm_v6.0.1_3b01e082`。哈希只覆盖
`runner-image/Dockerfile`、`runner-image/entrypoint.sh` 与底包引用，仓库里其他代码
变动不改变 tag。内容未变时脚本直接跳过，所以每次发版都可以无脑跑一遍。

amd 与 arm 两个 tag 都推完后，用 `--latest` 把两者合成多架构 `latest`：

```bash
./ictrek.app/scripts/build_runner_image.sh --latest --version 6.0.1
```

构建成功后脚本把 tag 写进飞书表的 `garm-runner` 列，用于登记。`--no-feishu` 跳过写表。

查仓库里已有的 tag：

```bash
./ictrek.app/scripts/build_runner_image.sh --list
```

推完后要人工把 garm 池的 `image` 字段改成仓库名（不带 tag）。provider 会按池的
`os_arch` 补上 `amd_` 或 `arm_` 前缀的 tag。池不要填 `latest`：V-Scheduler 用
`docker run --pull=never`，节点本地已有同名 tag 就不再拉取。

两种架构的镜像推送并记表后，在本地运行 `./ictrek.app/scripts/release.sh <版本>`。脚本核对本地提交与飞书记录后推送 `vos-garm-v<版本>`。CI 按发布表中的实际镜像引用打包，生成 GitHub Release，并发布到 VOS App Store。VOS 安装时选择与设备匹配的 `amd` 或 `arm` profile。

## 跨节点部署 runner

runner 实例要从元数据接口取注册令牌，并向本机回报状态。默认地址是
`http://172.17.0.1:1182`，那是本机的 docker 网关，只有本机上的容器能用。
runner 跑在别的节点上时，那个地址在对方机器上指向它自己的网关，请求会得到 404。

安装时设置两个应用变量：

| 变量 | 填什么 | 例子 |
|---|---|---|
| `GARM_RUNNER_URL` | 节点能访问的 garm 地址 | `http://10.144.144.232:31001` |
| `GARM_GITEA_RUNNER_URL` | 节点能访问的 Gitea 地址，含路径前缀 | `http://10.144.144.232:33000/app/com.ictrek.gitea` |

`GARM_RUNNER_URL` 的端口要和 compose 里发布的 `GARM_RUNNER_API_PORT`（默认 31001）一致。
这两个地址不能走 VOS 网关，网关要求访问令牌，runner 拿不到。

Gitea 的明文端口不在它自己的应用里发布，需要一个中转（例如 `alpine/socat`）把它
暴露到节点可达的地址，否则 `GARM_GITEA_RUNNER_URL` 无处可指。

改完之后，已存在的实例不会自动换地址：要删掉让它重建。

## 约束

- 发布前本地工作区必须干净。VOS 镜像使用同步到构建机的源码。
- 不得删除已发布的 tag。序号由 tag 反推。
- 不提交 `dist/`。

## 通过 Console 发布到应用商店

GitHub Release 完成后，独立的 `appstore` 任务在受限环境 `vos-appstore` 中调用 V-Scheduler 的共享发布工具。在环境中配置直连地址 `VOS_APPSTORE_URL`（只含协议、主机和端口）、`VOS_CONSOLE_USERNAME` 和 `VOS_CONSOLE_PASSWORD`。只允许可信发布分支和本应用的触发标签使用该环境。

任务核对 GitHub 安装包摘要和清单中的 `com.ictrek.garm`，通过 OIDC 发布到 `apps-prod` 的 `stable` 渠道，回查版本并比对下载内容。若仅商店步骤失败，先检查该版本是否已入库。确认未入库后只重跑失败任务，不覆盖已有版本。

## Immediate VOS publication

The release workflow submits the release digest to the central publisher and waits for the stable download to match the packaged bytes. Check the appstore job for the delivery link. If it fails, retry the failed job for the same release. Developers need no local dispatch credentials or central repository access.
