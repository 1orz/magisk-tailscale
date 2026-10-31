import { PlayIcon, PlugZapIcon, TriangleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useService, useServiceAction, useServiceOp, useStatus, type ServiceOp } from "@/hooks/use-tailscale"
import { BridgeMissingError } from "@/lib/exec"
import { cn } from "@/lib/utils"
import type { Status } from "@/lib/types"

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { t } = useTranslation()
  const missing = error instanceof BridgeMissingError
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlertIcon />
        </EmptyMedia>
        <EmptyTitle>{missing ? t("bridge.missingTitle") : t("service.loadFailed")}</EmptyTitle>
        <EmptyDescription>{missing ? t("bridge.missingDesc") : error.message}</EmptyDescription>
      </EmptyHeader>
      {!missing && (
        <EmptyContent>
          <Button variant="outline" onClick={onRetry}>
            {t("common.retry")}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}

function ServiceStopped() {
  const { t } = useTranslation()
  const start = useServiceAction("start", { success: t("service.started") })
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PlugZapIcon />
        </EmptyMedia>
        <EmptyTitle>{t("service.stoppedTitle")}</EmptyTitle>
        <EmptyDescription>{t("service.stoppedDesc")}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button disabled={start.isPending} onClick={() => start.mutate()}>
          {start.isPending ? <Spinner data-icon="inline-start" /> : <PlayIcon data-icon="inline-start" />}
          {t("service.start")}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

// ServiceBusy is shown while the daemon is being started, stopped or
// restarted and there is nothing older to show.
export function ServiceBusy({ op }: { op: ServiceOp }) {
  const { t } = useTranslation()
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Spinner />
        </EmptyMedia>
        <EmptyTitle>{t(`service.ops.${op}`)}</EmptyTitle>
        <EmptyDescription>{t("service.busyDesc")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

// Frozen shows the last known content, disabled, while a service action
// runs, so the page neither jumps nor offers actions that would collide.
// Render it whether frozen or not: a wrapper that comes and goes would
// remount the content and lose its state.
export function Frozen({ frozen, children }: { frozen: boolean; children: ReactNode }) {
  return (
    <fieldset
      disabled={frozen}
      aria-busy={frozen}
      className={cn("min-w-0 transition-opacity", frozen && "pointer-events-none opacity-60")}
    >
      {children}
    </fieldset>
  )
}

// RequireService renders children with the current status once the daemon
// is running and has answered, and the matching placeholder until then.
// During a start, stop or restart it keeps the last status, frozen.
export function RequireService({ children }: { children: (status: Status) => ReactNode }) {
  const service = useService()
  const status = useStatus()
  const op = useServiceOp()

  if (!op) {
    if (service.isPending) return <PageSkeleton />
    if (service.isError) return <ErrorState error={service.error} onRetry={() => service.refetch()} />
    if (!service.data.running) return <ServiceStopped />
    if (status.isPending) return <PageSkeleton />
    if (status.isError) return <ErrorState error={status.error} onRetry={() => status.refetch()} />
  } else if (!status.data) {
    return <ServiceBusy op={op} />
  }
  return <Frozen frozen={op !== undefined}>{children(status.data!)}</Frozen>
}
