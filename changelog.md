## v1.106.5-r2

Module update on Tailscale v1.106.5.

Upstream notes: https://tailscale.com/changelog#client

### Changes
- Give the module a logo and refresh the WebUI (d1260d3)
- Move the supervisor to the root cgroup when it starts (865f513)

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
