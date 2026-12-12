import { TagIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAction } from "@/hooks/use-tailscale"
import { api } from "@/lib/api"
import type { Prefs, Status } from "@/lib/types"
import { SettingsCard } from "@/pages/settings/shared"

export function DeviceNameCard({ status, prefs }: { status: Status; prefs: Prefs }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<string>()
  const name = draft ?? prefs.Hostname
  const save = useAction((h: string) => api.set({ hostname: h }), { success: t("common.saved") })

  return (
    <SettingsCard icon={TagIcon} title={t("settings.device.title")}>
      <Field>
        <FieldLabel htmlFor="hostname">{t("settings.device.hostname")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="hostname"
            value={name}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={status.Self?.HostName}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <Button
            variant="outline"
            disabled={name.trim() === prefs.Hostname || save.isPending}
            onClick={() => save.mutate(name.trim(), { onSuccess: () => setDraft(undefined) })}
          >
            {save.isPending && <Spinner data-icon="inline-start" />}
            {t("common.save")}
          </Button>
        </div>
        <FieldDescription>{t("settings.device.hostnameDesc")}</FieldDescription>
      </Field>
    </SettingsCard>
  )
}
