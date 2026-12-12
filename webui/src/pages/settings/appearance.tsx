import { PaletteIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { useTheme, type Theme } from "@/components/theme-provider"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  languageNames,
  languagePreference,
  languages,
  setLanguagePreference,
  type Language,
} from "@/i18n"
import { SettingsCard } from "@/pages/settings/shared"

const systemValue = "system"

export function AppearanceCard() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const [language, setLanguage] = useState<Language | "system">(languagePreference)

  const changeLanguage = (v: string) => {
    const pref = v as Language | "system"
    setLanguage(pref)
    setLanguagePreference(pref)
  }

  return (
    <SettingsCard icon={PaletteIcon} title={t("settings.ui.title")}>
      <Field>
        <FieldLabel htmlFor="language">{t("settings.ui.language")}</FieldLabel>
        <Select value={language} onValueChange={changeLanguage}>
          <SelectTrigger id="language" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              <SelectItem value={systemValue}>{t("settings.ui.system")}</SelectItem>
              {languages.map((l) => (
                <SelectItem key={l} value={l}>
                  {languageNames[l]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>{t("settings.ui.theme")}</FieldLabel>
        <ToggleGroup
          type="single"
          variant="outline"
          className="w-full"
          value={theme}
          onValueChange={(v) => v && setTheme(v as Theme)}
        >
          <ToggleGroupItem value={systemValue} className="flex-1">
            {t("settings.ui.system")}
          </ToggleGroupItem>
          <ToggleGroupItem value="light" className="flex-1">
            {t("settings.ui.light")}
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" className="flex-1">
            {t("settings.ui.dark")}
          </ToggleGroupItem>
        </ToggleGroup>
      </Field>
    </SettingsCard>
  )
}
