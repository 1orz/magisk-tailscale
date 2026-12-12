#!/usr/bin/env bash
# Usage: tools/module-json.sh
# Writes module.json, the descriptor the APatch module repository
# (repo.apatch.dev) reads from the default branch, for the version in
# upstream.lock. tools/release-meta.sh runs it for every release.
# shellcheck source=lib.sh
. "$(dirname "$0")/lib.sh"
load_lock

VERSION="$(module_version)"
VERSION_CODE="$(module_version_code)"
ZIP_NAME="$MODULE_ID-$VERSION-arm64.zip"

cat >"$ROOT/module.json" <<EOF
{
  "moduleid": "$MODULE_ID",
  "modulename": "Tailmask",
  "version": "$VERSION",
  "VersionCode": $VERSION_CODE,
  "metamodule": false,
  "summary": {
    "en": "Runs the official Tailscale on rooted Android through a kernel TUN: every app reaches the tailnet directly, alongside VPN apps such as v2rayNG.",
    "zh": "在 root 的 Android 上以内核 TUN 运行官方 Tailscale，所有 App 直接访问 tailnet，可与 v2rayNG 等 VPN App 同时使用。"
  },
  "description": {
    "en": "Built from the official Tailscale source with a few Android patches. Instead of VpnService it creates the kernel TUN interface tailscale0, so it doesn't take Android's VPN slot and works alongside other VPN apps. MagicDNS, exit nodes, subnet routes and multiple accounts, with a WebUI in English, Chinese and Japanese. arm64 only. Formerly Tailscale Next (magisk-tailscale-next).",
    "zh": "基于 Tailscale 官方源码构建，只叠加少量 Android 补丁。不使用 VpnService，而是创建内核 TUN 网卡 tailscale0，不占用 Android 的 VPN 位置，可与其他 VPN App 同时使用。支持 MagicDNS、出口节点、子网路由和多账号，提供中文、英文、日文 WebUI。仅支持 arm64。原名 Tailscale Next（magisk-tailscale-next）。"
  },
  "authors": ["1orz"],
  "license": "BSD-3-Clause",
  "sourceUrl": "https://github.com/$GH_REPO",
  "downloadUrl": "https://github.com/$GH_REPO/releases/download/$VERSION/$ZIP_NAME"
}
EOF
