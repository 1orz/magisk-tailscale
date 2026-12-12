import { GlobeIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAction } from "@/hooks/use-tailscale"
import { api } from "@/lib/api"
import { exitNode, peers, shortName } from "@/lib/tailscale"
import type { Prefs, Status } from "@/lib/types"
import { PrefSwitch, SettingsCard } from "@/pages/settings/shared"

const noExitNode = "none"

export function ExitNodeCard({ status, prefs }: { status: Status; prefs: Prefs }) {
  const { t } = useTranslation()
  const options = peers(status).filter((p) => p.ExitNodeOption)
  const current = exitNode(status)
  const set = useAction((ip: string) => api.set({ "exit-node": ip }), { success: t("common.saved") })

  const choose = (id: string) => {
    const peer = options.find((p) => p.ID === id)
    set.mutate(peer?.TailscaleIPs?.[0] ?? "")
  }

  return (
    <SettingsCard icon={GlobeIcon} title={t("settings.exitNode.title")} description={t("settings.exitNode.desc")}>
      <Field>
        <FieldLabel htmlFor="exit-node">{t("settings.exitNode.select")}</FieldLabel>
        <Select
          value={current?.ID ?? noExitNode}
          onValueChange={choose}
          disabled={set.isPending}
        >
          <SelectTrigger id="exit-node" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              <SelectItem value={noExitNode}>{t("settings.exitNode.none")}</SelectItem>
              {options.map((p) => (
                <SelectItem key={p.ID} value={p.ID} disabled={!p.Online && !p.ExitNode}>
                  {shortName(p)}
                  {!p.Online && ` (${t("settings.exitNode.offline")})`}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <PrefSwitch
        id="allow-lan"
        flag="exit-node-allow-lan-access"
        checked={prefs.ExitNodeAllowLANAccess}
        label={t("settings.exitNode.allowLan")}
        description={t("settings.exitNode.allowLanDesc")}
      />
    </SettingsCard>
  )
}
