import { RadioGroup as Radio } from "@base-ui/react/radio-group";
import { IconThemeDark } from "../icons/icon-theme-dark";
import { IconThemeLight } from "../icons/icon-theme-light";
import { IconThemeSystem } from "../icons/icon-theme-system";
import { useTheme } from "../theme/provider";
import { RadioGroupItem } from "./radio-group";
import { SectionTitle } from "./section-title";

export function ThemeConfig() {
  const { defaultTheme, theme, setTheme } = useTheme();

  return (
    <div className="space-y-2">
      <SectionTitle
        title="Theme"
        showReset={theme !== defaultTheme}
        onReset={() => setTheme(defaultTheme)}
      />
      <Radio
        value={theme}
        onValueChange={setTheme}
        className="grid w-full max-w-md grid-cols-3 gap-4"
      >
        {[
          {
            value: "system",
            label: "System",
            icon: IconThemeSystem,
          },
          {
            value: "light",
            label: "Light",
            icon: IconThemeLight,
          },
          {
            value: "dark",
            label: "Dark",
            icon: IconThemeDark,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} isTheme />
        ))}
      </Radio>
      <p className="text-muted-foreground text-sm">
        Choose between system preference, light mode, or dark mode
      </p>
    </div>
  );
}
