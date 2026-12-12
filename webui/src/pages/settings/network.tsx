import { WaypointsIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { Prefs } from "@/lib/types"
import { PrefSwitch, SettingsCard } from "@/pages/settings/shared"

export function NetworkCard({ prefs }: { prefs: Prefs }) {
  const { t } = useTranslation()
  return (
    <SettingsCard icon={WaypointsIcon} title={t("settings.network.title")}>
      <PrefSwitch
        id="accept-routes"
        flag="accept-routes"
        checked={prefs.RouteAll}
        label={t("settings.network.acceptRoutes")}
        description={t("settings.network.acceptRoutesDesc")}
      />
      <PrefSwitch
        id="accept-dns"
        flag="accept-dns"
        checked={prefs.CorpDNS}
        label={t("settings.network.acceptDNS")}
        description={t("settings.network.acceptDNSDesc")}
      />
      <PrefSwitch
        id="shields-up"
        flag="shields-up"
        checked={prefs.ShieldsUp}
        label={t("settings.network.shieldsUp")}
        description={t("settings.network.shieldsUpDesc")}
      />
    </SettingsCard>
  )
}
