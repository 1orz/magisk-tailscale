<p align="center"><img src="docs/images/logo.svg" width="112" alt="Tailmask logo"></p>

# Tailmask

English | [中文](#中文)

Root-level [Tailscale](https://tailscale.com) for rooted Android (Magisk / KernelSU / APatch).

- Built straight from the official [tailscale/tailscale](https://github.com/tailscale/tailscale) source (`GOOS=linux`, arm64, statically linked), with only the small set of Android patches in [`patches/`](patches/) on top.
- Checks for new upstream stable releases daily. When the patches apply and the tests pass, a new version is built and released automatically; otherwise an issue is opened.
- Doesn't take Android's VPN slot: it doesn't use `VpnService`, so it runs alongside other VPN apps (see [How it works](#how-it-works)).
- Kernel TUN mode (`tailscale0`): apps reach tailnet addresses directly, with MagicDNS and exit nodes, coexisting with netd's policy routing. The patches are described in [docs/patches.md](docs/patches.md).

> **Status: M1 in progress.** Tailscale SSH is not supported yet.

<table>
  <tr>
    <td align="center"><img src="docs/images/webui-overview.webp" height="420" alt="WebUI overview"><br><sub>Overview: connection switch, addresses, health</sub></td>
    <td align="center"><img src="docs/images/webui-devices.webp" height="420" alt="WebUI devices"><br><sub>Devices: this device first, exit nodes marked</sub></td>
    <td align="center"><img src="docs/images/webui-peer.webp" height="420" alt="WebUI device details"><br><sub>Device details: live latency, direct / relayed</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/webui-settings.webp" height="420" alt="WebUI settings"><br><sub>Settings: networking mode, port, theme, accounts</sub></td>
    <td align="center"><img src="docs/images/webui-logs.webp" height="420" alt="WebUI logs"><br><sub>Logs: tailscaled and service logs</sub></td>
    <td align="center"><img src="docs/images/webui-login.webp" height="420" alt="WebUI QR login"><br><sub>Logged out: scan the QR code or log in in a browser</sub></td>
  </tr>
</table>

<sub>The first five are screenshots from a real device (OnePlus PLQ110, Android 16, KernelSU) with private details blurred; the last one shows the light theme.</sub>

## Installation

1. Download `tailmask-*-arm64.zip` from [Releases](https://github.com/1orz/tailmask/releases/latest).
2. Install it in Magisk, KernelSU or APatch, then reboot.
3. Log in from the module's WebUI, or from a root shell:

   ```sh
   su -c tailscale up
   ```

Updates come through the root manager: the module points it at `update.json`.

> **KernelSU users:** recent KernelSU no longer mounts modules by itself. Install a metamodule (such as meta-overlayfs) to get the module's `system/bin` onto the PATH. Without one the module still starts at boot, but commands need their full path: `/data/adb/modules/tailmask/system/bin/tailscale` (likewise `tsctl`).

This project used to be called Tailscale Next (module ID `magisk-tailscale-next`). Installing Tailmask over it carries the login state and settings over (no need to log in again), and the old module is removed at the next reboot. Its data directory, `/data/adb/tailscale-next`, is no longer used and can be deleted.

If the older `magisk-tailscaled` module is installed, its login state is migrated too, and that module is disabled.

## Usage

### WebUI

Open the module's WebUI in KernelSU or APatch (on Magisk, use an app such as KsuWebUI or MMRL). It is available in English, Chinese and Japanese:

- **Overview**: connection switch, Tailscale IP and MagicDNS name (tap to copy), devices online, exit node, networking mode and health warnings; when logged out, a login link and QR code.
- **Devices**: the devices in the tailnet (with an icon for their OS), this device first. Tap one for its addresses and connection path, a live ping chart, and to use it as the exit node.
- **Settings**: exit node, running as an exit node / subnet router, subnet routes and MagicDNS switches, hostname, networking mode and port, multiple accounts (switch, add, remove), language and theme.
- **Logs**: tailscaled and service logs, highlighted, with optional line wrapping.

Everything refreshes once a second, and pauses while the page is in the background.

### Command line

| Command | Does |
|---|---|
| `tailscale ...` | The official CLI, already pointed at this module's daemon |
| `tsctl status` | Service status + `tailscale status` |
| `tsctl start` / `stop` / `restart` | Control the daemon (`restart` rereads the settings) |
| `tsctl log [-f] [service]` | Show the tailscaled log or the service log |
| `tsctl version` | Module and Tailscale versions |

- **Disabling the module** in the manager stops the daemon right away; enabling it starts it again.
- The manager's **Action** button (Magisk 28+ / KernelSU) toggles the daemon.
- tailscaled is restarted if it crashes (exponential backoff, up to 60 seconds).

### Settings

Settings live in `/data/adb/tailmask/config/settings.conf`; run `tsctl restart` after editing:

| Key | Default | Meaning |
|---|---|---|
| `TS_TUN_MODE` | `auto` | `auto` (TUN when `/dev/net/tun` exists) / `tun` / `userspace` |
| `TS_PORT` | `41641` | WireGuard UDP port |
| `TS_FIREWALL_MODE` | `iptables` | `iptables` / `nftables` / `auto` |
| `TS_VERBOSE` | `0` | Log verbosity |
| `TS_EXTRA_ARGS` | empty | Extra tailscaled flags |

### Files

| Path | Contents | On uninstall |
|---|---|---|
| `/data/adb/modules/tailmask/` | Binaries and scripts | Removed |
| `/data/adb/tailmask/state/` | Node identity (`tailscaled.state`) | **Kept** |
| `/data/adb/tailmask/config/` | Settings | **Kept** |
| `/data/adb/tailmask/{run,logs}/` | Socket, pids, logs | Removed |

The node identity is kept on uninstall, so a reinstall stays logged in. To remove everything, run `su -c touch /data/adb/tailmask/purge-on-uninstall` before uninstalling.

### MagicDNS

With `tailscale set --accept-dns=true` (the default), DNS queries the system sends to port 53 are redirected to Tailscale's 100.100.100.100, which forwards non-tailnet names to the current network's DNS servers. Limitations:

- **Private DNS** (DNS over TLS, port 853) is not redirected. With a Private DNS provider set in Android's settings, MagicDNS names won't resolve; set it to Off or Automatic.
- Queries to a loopback address (for example a local DNS module such as AdGuard Home) are not redirected.
- While another VPN app (such as v2rayNG) is on, queries going into its tun are left to that VPN, so apps routed through it can't resolve MagicDNS names (tailnet IPs still work). If needed, have that VPN send `ts.net` to `100.100.100.100`.

## How it works

The module doesn't use `VpnService`. It creates a kernel TUN interface, `tailscale0`, and adds one rule to netd's policy routing, at priority 10570: after netd's legacy_system rule (10000) and before its per-app VPN and network rules (11000+).

```mermaid
flowchart TD
    A["Packet from an app"] --> R1["Rule 10570: look up table 52<br/>(tailnet addresses, subnet routes, exit node)"]
    R1 -- match --> TS["tailscale0 (tailscaled)"]
    R1 -- no match --> R2["Rules 11000+<br/>netd's per-app routing"]
    TS --> W["Sent encrypted, marked bypass<br/>and protectedFromVpn"]
    R2 -- other apps --> NET["Default network<br/>(Wi-Fi / mobile data)"]
    R2 -- apps routed through another VPN --> VPN["That VPN's tunN<br/>(v2rayNG etc.)"]
    W -- stays out of other VPNs --> NET
```

- Traffic to the tailnet (and the default route, when using an exit node) goes to Tailscale first, whatever other VPN is on.
- Everything else goes to netd as usual: apps that were routed through another VPN still are.
- tailscaled's own connections are marked bypass and protectedFromVpn, so they neither loop back into `tailscale0` nor get captured by another VPN.
- On the way back: while another VPN takes the default route, Android only lets the apps it covers receive on that VPN's interface (and `lo`), dropping replies that arrive on `tailscale0`. So packets addressed to this device's tailnet addresses are handed from `tailscale0` to `lo` before they reach the app. Forwarded traffic is untouched, and the protection stays in place on every other interface.

[docs/patches.md](docs/patches.md) (in Chinese) describes each patch and how it was tested on real devices.

## Building

Needs bash, git, zip and Node.js; upstream's `./tool/go` downloads the Go toolchain.

```sh
make            # fetch + patch + test + build + webui + package → dist/*.zip
make webui      # build only the WebUI (webui/dist)
cd webui && npm run dev   # develop the WebUI against this machine's tailscale; changes are only logged
make smoke      # smoke test on arm64 Linux (or through qemu)
GO=go make      # use the local go instead of upstream's pinned toolchain
```

| File | Purpose |
|---|---|
| `upstream.lock` | The upstream version and commit being built (maintained by CI) |
| `build.conf` | Target platform, and the features compiled out |
| `patches/series` | The patches, in the order they apply |

## Releases

`.github/workflows/upstream.yml` runs daily at 03:23 UTC:

```mermaid
flowchart TD
    C["Daily at 03:23 UTC, or by hand"] --> Q{"New upstream stable release,<br/>or changes here?"}
    Q -- no --> N["Skip"]
    Q -- yes --> build
    subgraph build ["Build"]
        direction LR
        P["Patch"] --> T["go vet / go test"] --> B["Compile"] --> S["qemu smoke test"] --> Z["Package"]
    end
    build -- all pass --> R["Tag and publish the release<br/>(with build provenance)"]
    build -. any step fails .-> I["No release; open an issue<br/>(naming the patch that failed)"]
```

1. A new upstream stable release (even minor version) → build `vX.Y.Z-r1`.
2. Changes to `module/`, `patches/`, `webui/` or the build configuration since the last release → build `vX.Y.Z-rN+1`.
3. The build runs: patch → `go vet` / `go test` → compile → qemu smoke test → package.
4. When everything passes, `upstream.lock`, `update.json` and `changelog.md` are committed, the tag is pushed and the release is published, with build provenance. Releases are immutable.
5. When a step fails, nothing is released and an issue is opened (naming the patch that no longer applies).

It can also be run by hand from the Actions page; tick `force` to release a rebuild.

Versions are `v<tailscale version>-r<module revision>`; the versionCode is `major·10⁷ + minor·10⁴ + patch·10² + rev`.

## Credits

- [anasfanani/magisk-tailscaled](https://github.com/anasfanani/magisk-tailscaled): the earlier project running tailscaled under Magisk / KernelSU, whose approach this one builds on.

## License

BSD-3-Clause, like upstream Tailscale.

Tailmask is an independent community project, not affiliated with Tailscale Inc. Tailscale is a trademark of Tailscale Inc.

---

## 中文

在已 root 的 Android（Magisk / KernelSU / APatch）上运行 root 级别的 [Tailscale](https://tailscale.com)。

- 直接构建自 [tailscale/tailscale](https://github.com/tailscale/tailscale) 官方源码（`GOOS=linux`、arm64、静态链接），只叠加 [`patches/`](patches/) 中少量 Android 补丁。
- 每天自动检查上游稳定版。有新版本且补丁能打上、测试通过时，自动构建并发布；失败时自动开 Issue。
- 与 Android 的 VPN 互不占用：不使用 `VpnService`，可以和其他 VPN App 同时使用（[原理](#原理)）。
- 内核 TUN 模式（`tailscale0`）：App 可直接访问 tailnet 地址，支持 MagicDNS 和 exit node，并与 netd 的策略路由共存。所用补丁见 [docs/patches.md](docs/patches.md)。

> **当前状态：M1 进行中。** Tailscale SSH 尚未支持。

截图见上方英文部分。

### 安装

1. 从 [Releases](https://github.com/1orz/tailmask/releases/latest) 下载 `tailmask-*-arm64.zip`。
2. 在 Magisk / KernelSU / APatch 管理器中安装，然后重启。
3. 在模块的 WebUI 中登录，或在 root shell 中执行：

   ```sh
   su -c tailscale up
   ```

之后通过管理器检查更新即可，模块会读取 `update.json` 自动更新。

> **KernelSU 用户注意：** 新版 KernelSU 不再自带模块挂载，需要安装一个 metamodule（例如 meta-overlayfs），模块的 `system/bin` 才会出现在 PATH 中。没有 metamodule 时，模块照常开机运行，但需要用完整路径调用命令：`/data/adb/modules/tailmask/system/bin/tailscale`（`tsctl` 同理）。

本项目原名 Tailscale Next（模块 ID `magisk-tailscale-next`）。装过旧名字的模块时，安装 Tailmask 会迁移它的登录状态和配置（不需要重新登录），旧模块在下次重启时自动移除；旧的数据目录 `/data/adb/tailscale-next` 不再使用，可以手动删除。

如果装过旧的 `magisk-tailscaled` 模块，安装时会迁移它的登录状态（不需要重新登录），并禁用旧模块。

### 使用

#### WebUI

在 KernelSU 或 APatch 管理器中打开模块的 WebUI（Magisk 需借助 KsuWebUI、MMRL 等应用），支持中文、英文、日文：

- **概览**：连接开关、Tailscale IP 与 MagicDNS 名称（点击复制）、在线设备数、出口节点、网络模式、健康检查；未登录时显示登录链接和二维码。
- **设备**：tailnet 中的设备（按系统显示图标），本机置顶；点开可查看地址和连接方式，实时 ping 延迟曲线，一键用作出口节点。
- **设置**：出口节点、作为出口节点 / 子网路由、子网路由与 MagicDNS 开关、主机名、网络模式与端口、多账号（切换、添加、移除）、语言与主题。
- **日志**：tailscaled 与服务日志，高亮显示，可切换是否换行。

所有数据每秒刷新一次，页面在后台时暂停。

#### 命令行

| 命令 | 作用 |
|---|---|
| `tailscale ...` | 官方 CLI，已自动指向本模块的 daemon |
| `tsctl status` | 服务状态 + `tailscale status` |
| `tsctl start` / `stop` / `restart` | 控制 daemon（`restart` 会重新读取配置） |
| `tsctl log [-f] [service]` | 查看 tailscaled 日志或服务日志 |
| `tsctl version` | 模块与 tailscale 版本 |

- 在管理器中**禁用模块**会立即停止 daemon，重新启用后自动启动。
- 管理器的「操作」按钮（Magisk 28+ / KernelSU）用于切换启停。
- tailscaled 崩溃后会被自动拉起（指数退避，最长 60 秒）。

#### 配置

配置文件为 `/data/adb/tailmask/config/settings.conf`，修改后执行 `tsctl restart` 生效：

| 键 | 默认值 | 说明 |
|---|---|---|
| `TS_TUN_MODE` | `auto` | `auto`（有 `/dev/net/tun` 时用 TUN）/ `tun` / `userspace` |
| `TS_PORT` | `41641` | WireGuard UDP 端口 |
| `TS_FIREWALL_MODE` | `iptables` | `iptables` / `nftables` / `auto` |
| `TS_VERBOSE` | `0` | 日志详细程度 |
| `TS_EXTRA_ARGS` | 空 | 额外的 tailscaled 参数 |

#### 目录

| 路径 | 内容 | 卸载时 |
|---|---|---|
| `/data/adb/modules/tailmask/` | 二进制与脚本 | 删除 |
| `/data/adb/tailmask/state/` | 节点身份（`tailscaled.state`） | **保留** |
| `/data/adb/tailmask/config/` | 配置 | **保留** |
| `/data/adb/tailmask/{run,logs}/` | socket、pid、日志 | 删除 |

卸载时默认保留节点身份，重装后无需重新登录。如果想彻底清除，先执行 `su -c touch /data/adb/tailmask/purge-on-uninstall`，再卸载。

#### MagicDNS

开启 `tailscale set --accept-dns=true`（默认）后，系统发往 53 端口的 DNS 查询会被重定向到 Tailscale 的 100.100.100.100；非 tailnet 域名由它转发给当前网络的 DNS 服务器。限制：

- **私人 DNS**（Private DNS / DoT，853 端口）不会被重定向。如果在设置里指定了私人 DNS 提供商，MagicDNS 名称将无法解析，请设为「关闭」或「自动」。
- 发往本机回环地址的查询（例如 AdGuard Home 等本地 DNS 模块）不会被重定向。
- 同时开着其他 VPN App（例如 v2rayNG）时，进入它的 tun 的查询交给它自己解析，不会被重定向，因此走那个 VPN 的 App 无法解析 MagicDNS 名称（tailnet IP 不受影响）。需要的话，在那个 VPN 的 DNS 设置里把 `ts.net` 交给 `100.100.100.100`。

### 原理

本模块不使用 `VpnService`，而是创建内核 TUN 网卡 `tailscale0`，并在 netd 的策略路由中插入一条优先级为 10570 的规则：位于 netd 的 legacy_system（10000）之后、按应用划分的 VPN 和网络规则（11000+）之前。

```mermaid
flowchart TD
    A["App 发出的数据包"] --> R1["规则 10570：查 table 52<br/>（tailnet 地址、子网路由、出口节点）"]
    R1 -- 命中 --> TS["tailscale0（tailscaled）"]
    R1 -- 未命中 --> R2["规则 11000+<br/>netd 按应用分流"]
    TS --> W["加密后发出，带 bypass 和<br/>protectedFromVpn 标记"]
    R2 -- 其他 App --> NET["默认网络<br/>（Wi-Fi / 移动数据）"]
    R2 -- 走其他 VPN 的 App --> VPN["其他 VPN 的 tunN<br/>（v2rayNG 等）"]
    W -- 不进其他 VPN --> NET
```

- 发往 tailnet 的流量（以及使用出口节点时的默认路由）优先进入 Tailscale，不受其他 VPN 影响。
- 其余流量照常交给 netd，原本走其他 VPN 的 App 仍然走那个 VPN。
- tailscaled 自己的连接带 bypass 和 protectedFromVpn 标记，既不会绕回 `tailscale0`，也不会被其他 VPN 截走。
- 回程方向：其他 VPN 接管默认路由时，Android 只允许它覆盖的 App 从那个 VPN 的网卡（以及 `lo`）收包，从 `tailscale0` 进来的回包会被丢掉。因此发往本机 tailnet 地址的包会从 `tailscale0` 转交给 `lo` 再送达 App；转发流量不受影响，其他网卡上的这项保护照常生效。

每个补丁的作用和真机验证记录见 [docs/patches.md](docs/patches.md)。

### 构建

依赖 bash、git、zip、Node.js；Go 工具链由上游的 `./tool/go` 自动下载。

```sh
make            # fetch + patch + test + build + webui + package → dist/*.zip
make webui      # 只构建 WebUI（webui/dist）
cd webui && npm run dev   # 开发 WebUI：数据来自本机的 tailscale，修改类命令只记录不执行
make smoke      # 在 arm64 Linux 上（或借助 qemu）冒烟测试
GO=go make      # 使用本机 go 而不是上游钉死的工具链
```

| 文件 | 作用 |
|---|---|
| `upstream.lock` | 当前构建的上游版本与 commit（由 CI 维护） |
| `build.conf` | 目标平台，以及编译时裁掉的 feature |
| `patches/series` | 补丁及其应用顺序 |

### 发布流程

`.github/workflows/upstream.yml` 每天 03:23 UTC 运行：

```mermaid
flowchart TD
    C["每天 03:23 UTC 或手动触发"] --> Q{"上游有新稳定版，<br/>或本仓库有改动？"}
    Q -- 否 --> N["跳过"]
    Q -- 是 --> build
    subgraph build ["构建"]
        direction LR
        P["打补丁"] --> T["go vet / go test"] --> B["编译"] --> S["qemu 冒烟测试"] --> Z["打包"]
    end
    build -- 全部通过 --> R["打 tag，发布 Release<br/>（附 build provenance）"]
    build -. 任一步失败 .-> I["不发布，开 Issue<br/>（注明打不上的补丁）"]
```

1. 上游有新的稳定版（minor 为偶数）→ 构建 `vX.Y.Z-r1`。
2. 自上次发布以来 `module/`、`patches/`、`webui/` 或构建配置有改动 → 构建 `vX.Y.Z-rN+1`。
3. 构建依次执行：打补丁 → `go vet` / `go test` → 编译 → qemu 冒烟测试 → 打包。
4. 全部通过后，提交 `upstream.lock` / `update.json` / `changelog.md`，打 tag，发布 Release，并附带 build provenance。Release 为 immutable，发布后附件和 tag 不可更改。
5. 任一步失败则不发布，并开 Issue（会注明打不上的补丁）。

也可以在 Actions 页面手动触发，勾选 `force` 强制重新发布。

版本号格式为 `v<tailscale 版本>-r<模块修订号>`，versionCode 计算方式为 `major·10⁷ + minor·10⁴ + patch·10² + rev`。

### 致谢

- [anasfanani/magisk-tailscaled](https://github.com/anasfanani/magisk-tailscaled)：在 Magisk / KernelSU 下运行 tailscaled 的先行项目，本项目参考了它的思路。

### License

BSD-3-Clause，与上游 Tailscale 相同。

Tailmask 是独立的社区项目，与 Tailscale Inc. 没有关联。Tailscale 是 Tailscale Inc. 的商标。
