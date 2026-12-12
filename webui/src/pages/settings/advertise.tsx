import { RadioTowerIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAction } from "@/hooks/use-tailscale"
import { api } from "@/lib/api"
import { isAdvertisingExitNode, parseRoutes, subnetRoutes } from "@/lib/tailscale"
import type { Prefs } from "@/lib/types"
import { PrefSwitch, SettingsCard } from "@/pages/settings/shared"

export function AdvertiseCard({ prefs }: { prefs: Prefs }) {
  const { t } = useTranslation()
  const saved = subnetRoutes(prefs).join(", ")
  const [draft, setDraft] = useState<string>()
  const text = draft ?? saved
  const routes = parseRoutes(text)
  const save = useAction((r: string[]) => api.set({ "advertise-routes": r.join(",") }), {
    success: t("common.saved"),
  })

  return (
    <SettingsCard icon={RadioTowerIcon} title={t("settings.advertise.title")}>
      <PrefSwitch
        id="advertise-exit-node"
        flag="advertise-exit-node"
        checked={isAdvertisingExitNode(prefs)}
        label={t("settings.advertise.exitNode")}
        description={t("settings.advertise.exitNodeDesc")}
      />
      <FieldSeparator />
      <Field data-invalid={!routes || undefined}>
        <FieldLabel htmlFor="routes">{t("settings.advertise.routes")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="routes"
            value={text}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="192.168.1.0/24"
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={!routes || undefined}
          />
          <Button
            variant="outline"
            disabled={!routes || text === saved || save.isPending}
            onClick={() => routes && save.mutate(routes, { onSuccess: () => setDraft(undefined) })}
          >
            {save.isPending && <Spinner data-icon="inline-start" />}
            {t("common.save")}
          </Button>
        </div>
        {routes ? (
          <FieldDescription>{t("settings.advertise.routesDesc")}</FieldDescription>
        ) : (
          <FieldError>{t("settings.advertise.routesInvalid")}</FieldError>
        )}
      </Field>
    </SettingsCard>
  )
}
