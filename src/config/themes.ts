export type ThemeId = "navidad" | "ofrenda";

export type ThemeDefinition = {
  id: ThemeId;
  label: string;
  emoji: string;
  detail: string;
  /** Banderín de arriba. */
  banner: "luces" | "papel";
  /** Qué cae sobre el patio. */
  fall: "nieve" | "cempasuchil";
  /** Foto del altar. Solo la ofrenda la usa; el archivo no se borra. */
  altar: boolean;
};

/**
 * Cada ocasión es un tema. Para sumar otra: una entrada aquí y un bloque
 * `[data-theme="id"]` en globals.css. Las anteriores se siguen eligiendo
 * desde el botón Tema.
 */
export const themes: ThemeDefinition[] = [
  {
    id: "navidad",
    label: "Navidad",
    emoji: "🎄",
    detail: "Noche de invierno",
    banner: "luces",
    fall: "nieve",
    altar: false,
  },
  {
    id: "ofrenda",
    label: "Ofrenda",
    emoji: "🌼",
    detail: "Día de muertos",
    banner: "papel",
    fall: "cempasuchil",
    altar: true,
  },
];

export const DEFAULT_THEME: ThemeId = "navidad";
export const THEME_STORAGE_KEY = "patio-theme";

export function isThemeId(value: string | null): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

export function getTheme(id: ThemeId): ThemeDefinition {
  return themes.find((theme) => theme.id === id) ?? themes[0];
}
