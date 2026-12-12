# Tailmask

在已 root 的 Android（KernelSU / Magisk / APatch）上运行官方 [Tailscale](https://tailscale.com)：模块创建内核 TUN 网卡 `tailscale0`，所有 App 无需任何设置就能直接访问 tailnet。

## 特点

- **与其他 VPN 共存**：不使用 Android 的 `VpnService`，可以和 v2rayNG 等 VPN App 同时开启，走那个 VPN 的 App 也能访问 tailnet。
- **功能完整**：MagicDNS、出口节点（使用其他设备，或把本机作为出口节点）、子网路由、多账号。
- **官方源码**：直接构建自 tailscale/tailscale 的稳定版，只叠加少量公开的 Android 补丁；每天跟进上游，新版本自动构建发布。
- **WebUI**：在 KernelSU / APatch 管理器中打开，可扫码登录、查看设备和实时延迟、修改设置、查看日志；支持中文、英文、日文。

## 使用

1. 安装后重启。
2. 打开模块的 WebUI 登录，或在 root shell 中执行 `su -c tailscale up`。
3. 之后在 WebUI 中管理，或使用 `tsctl status`、`tsctl restart` 等命令。

> [!NOTE]
> 新版 KernelSU 需要安装一个 metamodule（例如 meta-overlayfs），`tailscale` 和 `tsctl` 命令才会出现在 PATH 中。没有 metamodule 时模块照常运行，命令需要用完整路径：`/data/adb/modules/tailmask/system/bin/tailscale`。

## 注意事项

- 仅支持 arm64 设备。
- 在系统设置里指定了私人 DNS 提供商时，MagicDNS 名称无法解析，请设为「关闭」或「自动」。
- 暂不支持 Tailscale SSH。
- 本项目原名 Tailscale Next（`magisk-tailscale-next`）。安装 Tailmask 会自动迁移登录状态和配置，旧模块在下次重启时移除。

## 链接

- 源码、原理和补丁说明：[1orz/tailmask](https://github.com/1orz/tailmask)
- 问题反馈：[Issues](https://github.com/1orz/tailmask/issues)

Tailmask 是独立的社区项目，与 Tailscale Inc. 没有关联。Tailscale 是 Tailscale Inc. 的商标。
