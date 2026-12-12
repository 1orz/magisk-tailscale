import { ArrowLeftRightIcon, LogOutIcon, Trash2Icon, UserPlusIcon, UserRoundIcon } from "lucide-react"
import { useTranslation } from "react-i18next"

import { LoginDrawer } from "@/components/login-drawer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { useAction, useProfiles } from "@/hooks/use-tailscale"
import { api } from "@/lib/api"
import { Confirm, SettingsCard } from "@/pages/settings/shared"

// AccountCard lists the accounts this device is logged in to: the current
// one can log out, the others can be switched to or removed, and more can
// be added.
export function AccountCard() {
  const { t } = useTranslation()
  const profiles = useProfiles()
  const current = profiles.data?.find((p) => p.selected)
  const switchTo = useAction(api.switchProfile, { success: t("settings.account.switched") })
  const remove = useAction(api.removeProfile, { success: t("settings.account.removed") })
  const logout = useAction(api.logout, { success: t("settings.account.loggedOut") })
  const busy = switchTo.isPending || remove.isPending || logout.isPending

  return (
    <SettingsCard icon={UserRoundIcon} title={t("settings.account.title")}>
      <ItemGroup className="gap-2">
        {profiles.data?.map((p) => (
          <Item key={p.id} variant={p.selected ? "muted" : "outline"} size="sm">
            <ItemContent className="min-w-0">
              <ItemTitle className="w-full">
                <span className="truncate">{p.account}</span>
                {p.selected && <Badge>{t("settings.account.current")}</Badge>}
              </ItemTitle>
              <ItemDescription className="truncate">{p.tailnet}</ItemDescription>
            </ItemContent>
            <ItemActions>
              {p.selected ? (
                <Confirm
                  title={t("settings.account.logoutConfirmTitle")}
                  description={t("settings.account.logoutConfirmDesc")}
                  action={t("settings.account.logout")}
                  onConfirm={() => logout.mutate()}
                >
                  <Button variant="destructive" size="sm" disabled={busy}>
                    {logout.isPending ? <Spinner data-icon="inline-start" /> : <LogOutIcon data-icon="inline-start" />}
                    {t("settings.account.logout")}
                  </Button>
                </Confirm>
              ) : (
                <>
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => switchTo.mutate(p.id)}>
                    {switchTo.isPending && switchTo.variables === p.id ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <ArrowLeftRightIcon data-icon="inline-start" />
                    )}
                    {t("settings.account.switch")}
                  </Button>
                  <Confirm
                    title={t("settings.account.removeConfirmTitle")}
                    description={t("settings.account.removeConfirmDesc", { account: p.account })}
                    action={t("settings.account.remove")}
                    onConfirm={() => remove.mutate(p.id)}
                  >
                    <Button variant="ghost" size="icon-sm" disabled={busy} aria-label={t("settings.account.remove")}>
                      <Trash2Icon />
                    </Button>
                  </Confirm>
                </>
              )}
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <LoginDrawer restoreProfile={current?.id}>
        <Button variant="outline" disabled={busy || !current}>
          <UserPlusIcon data-icon="inline-start" />
          {t("settings.account.add")}
        </Button>
      </LoginDrawer>
    </SettingsCard>
  )
}
