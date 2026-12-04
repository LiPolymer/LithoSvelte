import {
    Hct,
    applyTheme,
    argbFromHex,
    hexFromArgb,
    themeFromSourceColor,
} from '@material/material-color-utilities'

import type { ThemeConfig } from './config'

const darkQuery = '(prefers-color-scheme: dark)'
const CHART_HUE_OFFSETS = [0, 145, 55, 215, 295, 105] as const

function applyChartPalette(
    root: HTMLElement,
    seedArgb: number,
    dark: boolean,
) {
    const seedHct = Hct.fromInt(seedArgb)
    const baseHue = seedHct.hue
    const isNearNeutral = seedHct.chroma < 12
    const baseChroma = Math.min(Math.max(seedHct.chroma, 34), 48)

    CHART_HUE_OFFSETS.forEach((offset, index) => {
        const hue = (baseHue + offset) % 360
        const chroma =
            index === 0 && isNearNeutral
                ? Math.max(seedHct.chroma, 14)
                : isNearNeutral
                  ? 28
                  : Math.max(30, baseChroma - (index % 2 === 0 ? 0 : 4))
        const tone = dark
            ? 74 + (index % 2 === 0 ? 0 : -4)
            : 48 + (index % 2 === 0 ? 0 : 4)
        const hex = hexFromArgb(Hct.from(hue, chroma, tone).toInt())
        root.style.setProperty(`--md-sys-color-chart-${index + 1}`, hex)
    })
}

export interface MaterialThemeController {
    update(config: ThemeConfig): void
    dispose(): void
}

export function createMaterialThemeController(
    initialConfig: ThemeConfig,
): MaterialThemeController {
    const root = document.documentElement
    const media = window.matchMedia(darkQuery)
    let config = { ...initialConfig }
    let seedArgb = argbFromHex(config.seed)
    let theme = themeFromSourceColor(seedArgb)

    const apply = () => {
        const dark =
            config.mode === 'system'
                ? media.matches
                : config.mode === 'dark'

        applyTheme(theme, { target: root, dark })
        applyChartPalette(root, seedArgb, dark)

        root.dataset.theme = dark ? 'dark' : 'light'
        root.style.colorScheme = dark ? 'dark' : 'light'
    }

    apply()
    media.addEventListener('change', apply)

    return {
        update(nextConfig) {
            if (nextConfig.seed !== config.seed) {
                seedArgb = argbFromHex(nextConfig.seed)
                theme = themeFromSourceColor(seedArgb)
            }

            config = { ...nextConfig }
            apply()
        },
        dispose() {
            media.removeEventListener('change', apply)
        },
    }
}

export function installMaterialTheme(config: ThemeConfig): () => void {
    const controller = createMaterialThemeController(config)
    return () => controller.dispose()
}
