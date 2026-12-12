## v1.106.5-r1

Built from Tailscale v1.106.5.

Upstream notes: https://tailscale.com/changelog#client

### Changes
- Install qemu-user in CI now that qemu-user-static is gone (d6ebf4a)
- Let apps behind another VPN receive tailnet traffic (88bd8ea)
- docs: add some images in README.md (64aa394)
- Credit anasfanani/magisk-tailscaled in the README (75e6a13)
- Serialize service actions and keep the UI steady while they run (9bcd90b)

### Patches on top of upstream
- 0000-paths-android-module-socket.patch
- 0001-distro-android.patch
- 0002-fwmark-android.patch
- 0003-router-android-rules.patch
- 0004-dns-android.patch
- 0005-router-android-forward.patch
- 0006-resolver-android-exit-node.patch
- 0007-dns-forwarder-bypass-android.patch
- 0008-dns-android-vpn-passthrough.patch
- 0009-netmon-fib-rule-events.patch
- 0010-hostinfo-android.patch
- 0011-router-android-vpn-ingress.patch
