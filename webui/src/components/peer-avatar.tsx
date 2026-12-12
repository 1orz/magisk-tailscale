import { LaptopIcon, MonitorIcon, ServerIcon, SmartphoneIcon, TabletIcon } from "lucide-react"

import { StatusDot } from "@/components/status-dot"
import type { PeerStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

// DeviceIcon guesses the kind of device from its OS (and, for iPads, which
// report iOS, its name).
function DeviceIcon({ peer }: { peer: Pick<PeerStatus, "OS" | "HostName"> }) {
  const os = peer.OS.toLowerCase()
  const className = "size-5"
  if (os === "ios" && /ipad/i.test(peer.HostName)) return <TabletIcon className={className} />
  if (os === "ios" || os === "android") return <SmartphoneIcon className={className} />
  if (os === "macos" || os === "windows") return <LaptopIcon className={className} />
  if (os === "linux" || os === "freebsd" || os === "openbsd") return <ServerIcon className={className} />
  return <MonitorIcon className={className} />
}

// PeerAvatar is a device's icon with its online state in the corner.
export function PeerAvatar({ peer, className }: { peer: PeerStatus; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid size-10 shrink-0 place-items-center rounded-xl",
        peer.Online ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      <DeviceIcon peer={peer} />
      <StatusDot online={peer.Online} className="absolute -right-0.5 -bottom-0.5 size-2.5 ring-2 ring-card" />
    </span>
  )
}
