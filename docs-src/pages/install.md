---
title: 安装
---

LIPID+ v0.9.0 提供 **桌面版（macOS Apple Silicon / Windows 64 位）** 与 **命令行 CLI（macOS / Linux / Windows）** 两种使用方式，底层共用同一套本地引擎与冻结模型，默认开箱即支持 `.mzML`（`mzCrest`，非商业许可）、`.msp`、`.mgf` 与特征表输入。

## 系统要求

| 平台 | 架构与版本 | 桌面版 | 命令行 CLI | 内置 mzML（mzCrest） |
| --- | --- | --- | --- | --- |
| **macOS（Apple Silicon）** | macOS 13 (Ventura) 及以上，M1–M4 (`arm64`) | 支持（`.dmg`） | 支持（`bash`） | 默认包含（预编译） |
| **macOS（Intel）** | macOS 13 及以上 (`x86_64`) | 仅限 Apple Silicon | 支持（`bash`） | 无预编译包（可自编译或仅用 `.msp`/`.mgf`/特征表） |
| **Windows** | Windows 10 / 11，64 位 (`x64`) | 支持（`.exe`） | 支持（PowerShell 5.1 / 7） | 默认包含（预编译） |
| **Linux** | 64 位 (`x86_64`) | 即将推出 | 支持（`bash`） | 默认包含（预编译） |

安装前请确认本机满足以下条件：

- **Python 3.10–3.13**（推荐 3.11 或 3.12）。安装脚本会自动创建独立虚拟环境，不会修改系统 Python。
    - **macOS**：可使用 Homebrew（`brew install python@3.12`）或从 [python.org/downloads](https://www.python.org/downloads/) 安装。
    - **Windows**：从 [python.org/downloads](https://www.python.org/downloads/) 安装 Python 3.11 / 3.12，安装时务必勾选 **Add python.exe to PATH**。
    - **Linux**：确认已安装 `python3` 及 `python3-venv`（Debian / Ubuntu：`sudo apt install python3 python3-venv`；如使用 Conda / Mamba 环境，也可通过 `LIPID_PLUS_PYTHON` 指定解释器）。
- **磁盘空间**：至少预留 **1.5 GB** 可用空间（安装包约 0.17 GB、程序与冻结模型约 0.31 GB、虚拟环境依赖约 0.93 GB；临时解压目录位于安装目录内，不占用 `/tmp` 或 `%TEMP%`）。
- **网络与权限**：全程无需 `sudo` 或管理员权限。仅安装阶段需要联网下载程序包与 Python 依赖；安装完成后注释完全在本地离线运行。

## 桌面版

桌面版内置一键引擎安装与升级向导，适合日常交互式分析与可视化结果浏览。

> **注意** macOS 桌面版目前仅支持 **Apple Silicon（M1–M4）**。如使用 **Intel Mac** 或 **Linux**，请直接使用下方 [命令行](#命令行) 安装 CLI。

### 1. 下载安装包

- **macOS（Apple Silicon）**：[`LIPID+-0.9.0-arm64.dmg`](https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-arm64.dmg)（[SHA-256 校验](https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-arm64.dmg.sha256)）
- **Windows（64 位）**：[`LIPID+-0.9.0-x64-Setup.exe`](https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-x64-Setup.exe)（[SHA-256 校验](https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-x64-Setup.exe.sha256)）

下载后，macOS 双击 `.dmg` 按安装窗口内置的两步指引将 `LIPID+.app` 拖入 **应用程序（Applications）** 文件夹；Windows 双击 `.exe` 按向导完成安装（默认安装到当前用户目录，无需管理员权限）。

### 2. 首次打开放行（Gatekeeper / SmartScreen）

> **注意** v0.9.0 桌面安装包尚未进行商业代码签名，首次打开时操作系统会弹出安全确认提示，按以下两步放行即可。

#### macOS（Gatekeeper，macOS 15+）

1. 双击打开 `LIPID+.app` 时如弹出 *`"LIPID+.app" Not Opened`*（“无法打开” / “未打开”），点击 **完成（Done）** 关闭弹窗。
2. 打开 **系统设置 → 隐私与安全性（System Settings → Privacy & Security）**，向下滚动找到针对 `LIPID+` 的拦截提示，点击 **仍要打开（Open Anyway）** 并通过密码或触控 ID 确认。

如偏好命令行，也可以直接移除隔离属性后双击打开：

```bash
xattr -dr com.apple.quarantine "/Applications/LIPID+.app"
```

#### Windows（SmartScreen）

1. 双击 `LIPID+-0.9.0-x64-Setup.exe` 时如弹出 *“Windows 已保护你的电脑”（Windows protected your PC）*，点击弹窗中的 **更多信息（More info）**。
2. 点击底部出现的 **仍要运行（Run anyway）** 按钮继续安装向导。

### 3. 应用内一键安装或升级 LIPID+ 引擎

1. 启动 LIPID+ 桌面版。如果本机尚未安装后端引擎，界面会显示 **Environment not found** 引导页。
2. **Include mzML support (mzCrest — PolyForm Noncommercial 1.0.0)** 默认已勾选，安装后即可直接拖入 `.mzML` 原始谱图文件；如为商业用途或不需要 mzML 支持，可取消勾选。
3. 点击 **Install LIPID+ Engine**，桌面版会自动下载并配置引擎、冻结模型与 `mzcrest`，实时展示进度与日志（随时可点击 **Cancel** 中止）。
4. 若本机未检测到 Python 3.10–3.13，界面会提示缺失并提供 **Download Python 3.12** 入口，安装完成后点击 **Retry** 即可继续。
5. 安装完成后自动进入主界面，无需重启应用。
6. **升级旧版引擎（`0.8.x` → `0.9.0`）**：如果本机此前安装过 `0.8.x` 旧版引擎，可在 **Settings → Environment**（或在拖入 `.mzML` 后的提示页）直接点击 **Update LIPID+ Engine** 一键原地升级至 v0.9.0 并补齐 mzML 支持，已有的 `runs/` 结果目录会被完整保留。

## 命令行

命令行安装脚本会在不改动系统环境的前提下创建独立目录并注册 `lipid_plus` 命令，支持 **macOS（Apple Silicon 与 Intel）**、**Linux（x86_64）** 与 **Windows（x64）**；桌面版也会自动识别同一套安装环境。

### macOS / Linux

一键安装（在 Apple Silicon macOS 与 x86_64 Linux 上默认自动包含 `mzcrest` mzML 支持）：

```bash
curl -fsSL https://lipidplus.org/install.sh | bash
```

- 默认安装到 `~/.lipid_plus`，命令入口链接到 `~/.local/bin/lipid_plus`。如终端提示 `command not found`，请将 `~/.local/bin` 加入 `PATH` 并重新打开终端。
- **Linux 提示**：Debian / Ubuntu 上如缺少 `venv` 模块，请先执行 `sudo apt install python3 python3-venv`。
- **Intel Mac 提示**：由于本发行版不含 Intel Mac 预编译 `mzcrest`，默认命令会自动跳过 mzML 并顺利完成核心 CLI 安装；如需 `.mzML` 支持，可自行编译 `mzcrest` 并设置 `LIPID_PLUS_MZCREST`。

### Windows（PowerShell）

打开 PowerShell 5.1 或 PowerShell 7，运行一键安装（默认自动包含 `mzcrest` mzML 支持）：

```powershell
irm https://lipidplus.org/install.ps1 | iex
```

默认安装到 `%USERPROFILE%\.lipid_plus`（`$HOME\.lipid_plus`），命令为 `bin\lipid_plus.cmd`，安装脚本会自动将该目录加入当前用户的 `PATH`（重新打开终端生效）。

### mzML 支持（mzCrest）许可说明与关闭选项

> **注意** `.mzML` 原始文件预处理由独立组件 **mzCrest** 提供，采用 **PolyForm Noncommercial 1.0.0** 许可协议，**仅限非商业用途（non-commercial use only）**。v0.9.0 默认在受支持平台上自动安装 `mzcrest`。如用于商业用途或希望跳过 / 移除 `mzcrest`，请传入 `LIPID_PLUS_WITH_MZML=0`（不安装 mzCrest 不影响 `.msp`、`.mgf` 及 MS-DIAL / MZmine 特征表的完整脂质注释功能）。

跳过或移除 mzCrest（macOS / Linux）：

```bash
curl -fsSL https://lipidplus.org/install.sh | LIPID_PLUS_WITH_MZML=0 bash
```

跳过或移除 mzCrest（Windows PowerShell）：

```powershell
$env:LIPID_PLUS_WITH_MZML='0'; irm https://lipidplus.org/install.ps1 | iex
```

### 常用环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `LIPID_PLUS_HOME` | `~/.lipid_plus`（Windows 为 `$HOME\.lipid_plus`） | 自定义安装目录（包含 `app/`、`venv/`、`bin/`、`runs/`） |
| `LIPID_PLUS_PYTHON` | 自动探测 3.10–3.13 | 指定用于创建虚拟环境的 Python 解释器路径 |
| `LIPID_PLUS_WITH_MZML` | 默认开启（自动安装预编译 `mzcrest`） | 设为 `0` 跳过或在升级时移除 `mzcrest`（商业用途 / 无 mzML 安装） |
| `LIPID_PLUS_BIN_DIR` | `~/.local/bin`（macOS / Linux） | 指定 `lipid_plus` 软链接所在目录 |
| `LIPID_PLUS_TORCH_INDEX` | Linux / Windows 默认 CPU wheel 源 | 自定义 PyTorch pip 源（如使用本地镜像或 CUDA 环境） |

## 自检

安装完成后，运行自检命令确认冻结模型、配置文件及 `mzcrest` 状态完好：

```bash
lipid_plus doctor
```

自检会逐项校验 `LOCK.json` 中记录的全部冻结文件 SHA-256 哈希值：

- 全部通过时输出 `[doctor] PASS  every file is present and unchanged`，退出码为 `0`。
- 若已安装 mzCrest（默认），会同时校验其版本与当前发行版固定（pinned）的 SHA-256 并输出 `[doctor] mzML input: PASS mzcrest ...`；若使用 `LIPID_PLUS_WITH_MZML=0` 跳过安装，会显示为未安装提示（不影响通过）。

使用桌面版时，也可在 **Settings → Self-check** 中一键运行同样的完整性校验。

## 升级与卸载

### 升级

- **桌面版应用内升级**：已有 `0.8.x` 或更早引擎的用户，可直接在桌面版 **Settings → Environment** 点击 **Update LIPID+ Engine** 一键升级至 v0.9.0（包含 mzML 支持），历史 `runs/` 结果不受影响。
- **命令行原地升级**：直接重新运行对应平台的安装命令即可原地升级，安装程序会在校验通过后原子替换 `app/`，不会影响 `runs/` 中已保存的分析结果；如需在升级时移除 mzCrest，传入 `LIPID_PLUS_WITH_MZML=0`。
- **桌面版客户端**：从 [lipidplus.org](https://lipidplus.org/) 下载新版 `.dmg` 或 `.exe` 覆盖安装即可。

### 卸载

**macOS / Linux**

```bash
rm -rf ~/.lipid_plus ~/.local/bin/lipid_plus
```

桌面版直接将 **应用程序（Applications）** 中的 `LIPID+.app` 移至废纸篓即可。

**Windows（PowerShell）**

```powershell
Remove-Item -Recurse -Force "$HOME\.lipid_plus"
```

桌面版可通过 Windows **设置 → 应用 → 已安装的应用** 卸载 **LIPID+**。

> **提示** 如果分析结果保存在默认的 `~/.lipid_plus/runs` 目录中，执行彻底删除前请先将需要保留的结果目录移到其它位置。
