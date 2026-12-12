import { RotateCwIcon, ServerCogIcon, SquareIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useAction, useConfig, useServiceAction, useServiceOp } from "@/hooks/use-tailscale"
import { api } from "@/lib/api"
import type { TunMode } from "@/lib/types"
import { SettingsCard } from "@/pages/settings/shared"

export function ServiceCard({ running }: { running: boolean }) {
  const { t } = useTranslation()
  const config = useConfig()
  // Set once a setting changed in this session, until the next restart.
  const [needsRestart, setNeedsRestart] = useState(false)
  const [draftPort, setDraftPort] = useState<string>()
  const savedPort = config.data ? String(config.data.port) : ""
  const port = draftPort ?? savedPort
  const portValid = /^\d{1,5}$/.test(port) && Number(port) <= 65535

  const setMode = useAction((m: TunMode) => api.setTunMode(m), { success: t("common.saved") })
  const savePort = useAction((p: number) => api.setPort(p), { success: t("common.saved") })
  const restart = useServiceAction("restart", { success: t("settings.service.restarted") })
  const stop = useServiceAction("stop", { success: t("settings.service.stopped") })
  const op = useServiceOp()
  const doRestart = () => restart.mutate(undefined, { onSuccess: () => setNeedsRestart(false) })

  const changed = { onSuccess: () => setNeedsRestart(true) }
  const portChanged = {
    onSuccess: () => {
      setNeedsRestart(true)
      setDraftPort(undefined)
    },
  }

  return (
    <SettingsCard icon={ServerCogIcon} title={t("settings.service.title")}>
      <Field>
        <FieldLabel>{t("settings.service.mode")}</FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          className="w-full"
          value={(setMode.isPending ? setMode.variables : config.data?.tunMode) ?? ""}
          disabled={!config.data || setMode.isPending || op !== undefined}
          onValueChange={(m) => m && setMode.mutate(m as TunMode, changed)}
        >
          <ToggleGroupItem value="auto" className="flex-1">
            {t("settings.service.modeAuto")}
          </ToggleGroupItem>
          <ToggleGroupItem value="tun" className="flex-1">
            {t("settings.service.modeTun")}
          </ToggleGroupItem>
          <ToggleGroupItem value="userspace" className="flex-1">
            {t("settings.service.modeUserspace")}
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>{t("settings.service.modeDesc")}</FieldDescription>
      </Field>
      <Field data-invalid={!portValid || undefined}>
        <FieldLabel htmlFor="port">{t("settings.service.port")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="port"
            value={port}
            inputMode="numeric"
            onChange={(e) => setDraftPort(e.target.value)}
            aria-invalid={!portValid || undefined}
            disabled={!config.data || op !== undefined}
          />
          <Button
            variant="outline"
            disabled={!portValid || port === savedPort || savePort.isPending || op !== undefined}
            onClick={() => savePort.mutate(Number(port), portChanged)}
          >
            {savePort.isPending && <Spinner data-icon="inline-start" />}
            {t("common.save")}
          </Button>
        </div>
        {portValid ? (
          <FieldDescription>{t("settings.service.portDesc")}</FieldDescription>
        ) : (
          <FieldError>{t("settings.service.portInvalid")}</FieldError>
        )}
      </Field>
      {needsRestart && running && !op && (
        <Alert>
          <RotateCwIcon />
          <AlertTitle>{t("settings.service.restartNeeded")}</AlertTitle>
          <AlertAction>
            <Button size="sm" onClick={doRestart}>
              {t("settings.service.restartNow")}
            </Button>
          </AlertAction>
        </Alert>
      )}
      <div className="flex gap-2">
        <Button className="flex-1" disabled={op !== undefined} onClick={doRestart}>
          {op === "restart" ? <Spinner data-icon="inline-start" /> : <RotateCwIcon data-icon="inline-start" />}
          {op === "restart" ? t("service.ops.restart") : t("settings.service.restart")}
        </Button>
        {running && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="flex-1" disabled={op !== undefined}>
                {op === "stop" ? <Spinner data-icon="inline-start" /> : <SquareIcon data-icon="inline-start" />}
                {op === "stop" ? t("service.ops.stop") : t("settings.service.stop")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("settings.service.stopConfirmTitle")}</AlertDialogTitle>
                <AlertDialogDescription>{t("settings.service.stopConfirmDesc")}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => stop.mutate()}>
                  {t("settings.service.stop")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </SettingsCard>
  )
}
