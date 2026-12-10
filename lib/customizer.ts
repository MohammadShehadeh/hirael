import { BASE_COLOR_NAMES, getThemesForBaseColor, type BaseColorName } from '@/registry/base-colors';
import { THEME_BY_NAME, type ThemeTokens } from '@/registry/themes';
import { BASE_LABELS, DEFAULT_BASE, REGISTRY_BASES, type RegistryBase } from '@/registry/hirael/registry-meta';
import { FONTS, FONT_BY_NAME } from '@/lib/fonts';

export type ThemeMode = 'light' | 'dark';

export const MODE_STORAGE_KEY = 'hirael.theme.mode.v1';
export const CONFIG_STORAGE_KEY = 'hirael.customizer.v1';
export const CSS_STORAGE_KEY = 'hirael.customizer.css.v1';
export const STYLE_ELEMENT_ID = 'hirael-customizer';
const SCOPE_ATTR = 'data-customizer-scope';
const SCOPE_SELECTOR = `[${SCOPE_ATTR}]`;

export const BASES = REGISTRY_BASES.map((name) => ({
  name,
  title: BASE_LABELS[name],
}));

export const ICON_LIBRARIES = [
  { name: 'lucide', title: 'Lucide', pkg: 'lucide-react' },
  { name: 'tabler', title: 'Tabler Icons', pkg: '@tabler/icons-react' },
  { name: 'hugeicons', title: 'HugeIcons', pkg: '@hugeicons/react' },
  { name: 'phosphor', title: 'Phosphor Icons', pkg: '@phosphor-icons/react' },
  { name: 'remixicon', title: 'Remix Icon', pkg: '@remixicon/react' },
] as const;
export type IconLibraryName = (typeof ICON_LIBRARIES)[number]['name'];

export const RADII = [
  { name: 'default', title: 'Default', value: '' },
  { name: 'none', title: 'None', value: '0' },
  { name: 'small', title: 'Small', value: '0.45rem' },
  { name: 'medium', title: 'Medium', value: '0.625rem' },
  { name: 'large', title: 'Large', value: '0.875rem' },
] as const;
export type RadiusName = (typeof RADII)[number]['name'];

export interface CustomizerConfig {
  base: RegistryBase;
  iconLibrary: IconLibraryName;
  previewOnly: boolean;
  baseColor: BaseColorName;
  theme: string;
  chartColor: string;
  font: string;
  radius: RadiusName;
}

export const DEFAULT_CONFIG: CustomizerConfig = {
  base: DEFAULT_BASE,
  iconLibrary: 'lucide',
  previewOnly: false,
  baseColor: 'neutral',
  theme: 'neutral',
  chartColor: 'neutral',
  font: 'outfit',
  radius: 'default',
};

const ICON_LIBRARY_NAMES = ICON_LIBRARIES.map((library) => library.name);
const RADIUS_NAMES = RADII.map((radius) => radius.name);
const FONT_NAMES = FONTS.map((font) => font.name);

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.find((option) => option === value) ?? fallback;

export const normalizeConfig = (raw: Partial<CustomizerConfig> | null | undefined): CustomizerConfig => {
  const baseColor = pick(raw?.baseColor, BASE_COLOR_NAMES, DEFAULT_CONFIG.baseColor);
  const themeNames = getThemesForBaseColor(baseColor).map((t) => t.name);
  const theme = pick(raw?.theme, themeNames, baseColor);
  const chartColor = pick(raw?.chartColor, themeNames, theme);

  return {
    base: pick(raw?.base, REGISTRY_BASES, DEFAULT_CONFIG.base),
    iconLibrary: pick(raw?.iconLibrary, ICON_LIBRARY_NAMES, DEFAULT_CONFIG.iconLibrary),
    previewOnly: raw?.previewOnly === true,
    baseColor,
    theme,
    chartColor,
    font: pick(raw?.font, FONT_NAMES, DEFAULT_CONFIG.font),
    radius: pick(raw?.radius, RADIUS_NAMES, DEFAULT_CONFIG.radius),
  };
};

// Object.keys widens to string[]; DEFAULT_CONFIG has exactly the config's keys.
export const isDefaultConfig = (config: CustomizerConfig) =>
  (Object.keys(DEFAULT_CONFIG) as (keyof CustomizerConfig)[]).every((key) => config[key] === DEFAULT_CONFIG[key]);

export interface ResolvedTokens {
  light: ThemeTokens;
  dark: ThemeTokens;
  fontFamily: string | null;
}

const CHART_KEYS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'];

export const resolveTokens = (config: CustomizerConfig): ResolvedTokens => {
  const light: ThemeTokens = {};
  const dark: ThemeTokens = {};
  const overlay = (name: string, keys?: readonly string[]) => {
    const theme = THEME_BY_NAME[name];
    if (!theme) return;
    for (const [k, v] of Object.entries(theme.cssVars.light)) {
      if (!keys || keys.includes(k)) light[k] = v;
    }
    for (const [k, v] of Object.entries(theme.cssVars.dark)) {
      if (!keys || keys.includes(k)) dark[k] = v;
    }
  };

  // app/globals.css already is the default base color, so repeating it would only inject a copy of the page's own CSS.
  if (config.baseColor !== DEFAULT_CONFIG.baseColor) overlay(config.baseColor);
  if (config.theme !== config.baseColor) overlay(config.theme);
  if (config.chartColor !== config.theme) {
    for (const k of CHART_KEYS) {
      delete light[k];
      delete dark[k];
    }
    overlay(config.chartColor, CHART_KEYS);
  }

  const radius = RADII.find((r) => r.name === config.radius);
  if (radius?.value) {
    light.radius = radius.value;
    dark.radius = radius.value;
  }

  const fontFamily = config.font === DEFAULT_CONFIG.font ? null : (FONT_BY_NAME[config.font]?.family ?? null);

  return { light, dark, fontFamily };
};

const declarations = (vars: ThemeTokens) =>
  Object.entries(vars)
    .map(([k, v]) => `--${k}:${v};`)
    .join('');

const rule = (selector: string, body: string) => (body ? `${selector}{${body}}` : '');

export const buildCustomizerCss = (tokens: ResolvedTokens, isScoped: boolean): string => {
  const scope = isScoped ? ` ${SCOPE_SELECTOR}` : '';
  const font = tokens.fontFamily ? `--font-sans-active:${tokens.fontFamily};` : '';

  return [
    rule(`.light${scope}`, declarations(tokens.light)),
    rule(`.dark${scope}`, declarations(tokens.dark)),
    isScoped ? rule(SCOPE_SELECTOR, font ? `${font}font-family:var(--font-sans-active);` : '') : rule(':root', font),
  ]
    .filter(Boolean)
    .join('\n');
};

export const formatThemeCss = (tokens: ResolvedTokens): string => {
  const block = (selector: string, vars: ThemeTokens) => {
    const keys = Object.keys(vars);
    if (!keys.length) return '';

    return `${selector} {\n${keys.map((k) => `  --${k}: ${vars[k]};`).join('\n')}\n}`;
  };

  return [block(':root', tokens.light), block('.dark', tokens.dark)].filter(Boolean).join('\n\n');
};

export const isEmbedPath = (pathname: string) => pathname.startsWith('/embed/');

/** Runs before paint so a saved theme does not flash. Previews ignore that saved theme, and `?theme=` locks the frame. */
export const customizerPrehydrationScript = (): string => {
  return `(()=>{try{
    if(location.pathname.indexOf('/embed/')===0){
      var t=new URLSearchParams(location.search).get('theme');
      if(t==='light'||t==='dark'){
        document.documentElement.classList.remove('light','dark');
        document.documentElement.classList.add(t);
        document.documentElement.style.colorScheme=t;
      }
    }
    var raw=localStorage.getItem(${JSON.stringify(CSS_STORAGE_KEY)});
    if(!raw)return;
    var s=JSON.parse(raw);
    var css=location.pathname.indexOf('/embed/')===0?s.embed:s.main;
    if(!css)return;
    var el=document.createElement('style');
    el.id=${JSON.stringify(STYLE_ELEMENT_ID)};
    el.textContent=css;
    document.head.appendChild(el);
  }catch(e){}})();`;
};
