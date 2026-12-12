import {
  ChevronRightIcon,
  ExternalLinkIcon,
  LogInIcon,
  NetworkIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

import { CopyButton } from "@/components/copy-button"
import { LoginDrawer } from "@/components/login-drawer"
import { Logo } from "@/components/logo"
import { RequireService } from "@/components/require-service"
import { StatusDot } from "@/components/status-dot"
import { ValueRow } from "@/components/value-row"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { useAction, useService } from "@/hooks/use-tailscale"
import { ADMIN_URL, api } from "@/lib/api"
import { exitNode, fqdn, ipv4, ipv6, peers, shortName } from "@/lib/tailscale"
import type { Status } from "@/lib/types"
import { cn } from "@/lib/utils"

type Nav = { onShowSettings: () => void; onShowDevices: () => void }

export function OverviewPage(nav: Nav) {
  return <RequireService>{(status) => <Overview status={status} {...nav} />}</RequireService>
}

function Overview({ status, ...nav }: { status: Status } & Nav) {
  const { t } = useTranslation()

  // Announce the end of a login started from this page.
  const previous = useRef(status.BackendState)
  useEffect(() => {
    if (previous.current === "NeedsLogin" && status.BackendState !== "NeedsLogin") {
      toast.success(t("login.success"))
    }
    previous.current = status.BackendState
  }, [status.BackendState, t])

  switch (status.BackendState) {
    case "NeedsLogin":
    case "NoState":
      return <LoginCard status={status} />
    case "NeedsMachineAuth":
      return <MachineAuthCard />
  }

  return (
    <div className="flex flex-col gap-4">
      <ConnectionCard status={status} />
      <Stats status={status} {...nav} />
      <HealthAlert health={status.Health} />
      <AddressCard status={status} />
      <VersionLine />
    </div>
  )
}

// Hero is the logo over a title and description, for the states with a
// single thing to do.
function Hero({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card className="relative overflow-hidden">
      <Glow />
      <CardContent className="relative flex flex-col items-center gap-4 py-4 text-center">
        <Logo className="size-20 rounded-[1.4rem] shadow-lg shadow-primary/20" />
        <div className="flex flex-col gap-1.5">
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          <p className="text-sm text-balance text-muted-foreground">{description}</p>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-linear-to-br from-primary/16 via-primary/4 to-transparent transition-opacity duration-500",
        className,
      )}
    />
  )
}

function LoginCard({ status }: { status: Status }) {
  const { t } = useTranslation()
  return (
    <Hero title={t("login.title")} description={t("login.desc")}>
      <LoginDrawer authURL={status.AuthURL}>
        <Button className="w-full">
          <LogInIcon data-icon="inline-start" />
          {t("login.button")}
        </Button>
      </LoginDrawer>
    </Hero>
  )
}

function MachineAuthCard() {
  const { t } = useTranslation()
  const open = useAction(() => api.openURL(ADMIN_URL))
  return (
    <Hero title={t("machineAuth.title")} description={t("machineAuth.desc")}>
      <Button variant="outline" className="w-full" onClick={() => open.mutate()}>
        <ExternalLinkIcon data-icon="inline-start" />
        {t("machineAuth.open")}
      </Button>
    </Hero>
  )
}

function ConnectionCard({ status }: { status: Status }) {
  const { t } = useTranslation()
  const running = status.BackendState === "Running"
  const connected = running || status.BackendState === "Starting"
  const toggle = useAction((on: boolean) => (on ? api.up() : api.down()))
  const self = status.Self
  const user = self && status.User?.[String(self.UserID)]
  const address = self && (ipv4(self) ?? ipv6(self))

  return (
    <Card className={cn("relative overflow-hidden transition-colors", running && "border-primary/30")}>
      <Glow className={running ? "opacity-100" : "opacity-0"} />
      <CardContent className="relative flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-2xl transition-colors",
              running ? "bg-primary text-primary-foreground ring-4 ring-primary/15" : "bg-muted text-muted-foreground",
            )}
          >
            <NetworkIcon className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-base font-semibold">
              {self ? shortName(self) : t("overview.connect")}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {[status.CurrentTailnet?.Name, user?.LoginName].filter(Boolean).join(" · ") ||
                t(`state.${status.BackendState}`)}
            </p>
          </div>
          <Switch
            aria-label={t("overview.connect")}
            checked={toggle.isPending ? toggle.variables : connected}
            disabled={toggle.isPending}
            onCheckedChange={(on) => toggle.mutate(on)}
          />
        </div>

        {address && (
          <div className="flex items-center gap-2 rounded-xl border bg-background/60 py-2 pr-2 pl-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{t("overview.address")}</p>
              <p className="truncate font-mono text-lg font-semibold tracking-tight">{address}</p>
            </div>
            <CopyButton value={address} label={t("overview.address")} />
          </div>
        )}

        {/* The header's badge already says when it's connected. */}
        {!connected && (
          <p className="text-sm text-muted-foreground">
            {t(`state.${status.BackendState}`)} · {t("overview.connectDesc")}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function Stats({ status, onShowSettings, onShowDevices }: { status: Status } & Nav) {
  const { t } = useTranslation()
  const service = useService()
  const all = peers(status)
  const online = all.filter((p) => p.Online).length
  const node = exitNode(status)
  const tun = service.data?.tun
  const mode = !tun
    ? "—"
    : tun === "userspace-networking"
      ? t("overview.modeUserspaceShort")
      : t("overview.modeTunShort")

  return (
    <div className="grid grid-cols-3 gap-2.5">
      <Stat label={t("overview.onlineDevices")} onClick={onShowDevices}>
        <span className="tabular-nums">{online}</span>
        <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">/ {all.length}</span>
      </Stat>
      <Stat label={t("overview.exitNode")} onClick={onShowSettings}>
        {node ? (
          <span className="flex min-w-0 items-center gap-1.5">
            <StatusDot online={node.Online} />
            <span className="truncate">{shortName(node)}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">{t("overview.exitNodeNone")}</span>
        )}
      </Stat>
      <Stat label={t("overview.mode")}>{mode}</Stat>
    </div>
  )
}

function Stat({
  label,
  onClick,
  children,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
}) {
  const Comp = onClick ? "button" : "div"
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-3 text-left",
        onClick && "transition-colors hover:bg-accent active:bg-accent",
      )}
    >
      <span className="flex items-center justify-between gap-1 text-xs text-muted-foreground">
        <span className="truncate">{label}</span>
        {onClick && <ChevronRightIcon className="size-3.5 shrink-0 opacity-60" />}
      </span>
      <span className="flex min-w-0 items-baseline truncate font-heading text-base font-semibold">{children}</span>
    </Comp>
  )
}

function HealthAlert({ health }: { health: string[] | null }) {
  const { t } = useTranslation()
  if (!health?.length) return null
  return (
    <Alert>
      <TriangleAlertIcon />
      <AlertTitle>{t("overview.health")}</AlertTitle>
      <AlertDescription>
        <ul className="flex list-disc flex-col gap-1 pl-4">
          {health.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  )
}

// AddressCard lists the device's addresses other than the one the
// connection card shows.
function AddressCard({ status }: { status: Status }) {
  const { t } = useTranslation()
  const self = status.Self
  if (!self) return null
  const v4 = ipv4(self)
  const v6 = ipv6(self)
  const name = fqdn(self)
  const rows = [
    v4 && v6 && { label: t("overview.ipv6"), value: v6 },
    name && { label: t("overview.magicDNS"), value: name },
  ].filter((r) => !!r)
  if (rows.length === 0) return null
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t("overview.addresses")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col">
        {rows.map((r) => (
          <ValueRow key={r.label} label={r.label} value={r.value} copy={r.value} />
        ))}
      </CardContent>
    </Card>
  )
}

function VersionLine() {
  const { t } = useTranslation()
  const service = useService()
  if (!service.data) return null
  const { moduleVersion, tailscaleVersion } = service.data
  return (
    <p className="px-1 text-center text-xs text-muted-foreground">
      {t("overview.moduleVersion")} {moduleVersion} · {t("overview.tailscaleVersion")} {tailscaleVersion}
    </p>
  )
}
