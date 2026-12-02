import {
    isThemeMode,
    normalizeThemeSeed,
    readThemeConfigCookie,
    themeConfig,
    writeThemeConfigCookie,
    type ThemeConfig,
} from './config'
import {
    createMaterialThemeController,
    type MaterialThemeController,
} from './materialTheme'
import { installPhoneDeviceMode } from '../internal/deviceMode'

let currentConfig: ThemeConfig = readThemeConfigCookie()
let controller: MaterialThemeController | undefined
const listeners = new Set<(config: ThemeConfig) => void>()

export function subscribeThemeConfig(
    listener: (config: ThemeConfig) => void,
): () => void {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}

export function installTheme() {
    const disposeDeviceMode = installPhoneDeviceMode()
    const installedController = createMaterialThemeController(currentConfig)
    controller = installedController

    return () => {
        installedController.dispose()
        disposeDeviceMode()

        if (controller === installedController) {
            controller = undefined
        }
    }
}

export function getThemeConfig(): ThemeConfig {
    return { ...currentConfig }
}

export function updateTheme(config: Partial<ThemeConfig>): void {
    const seed = config.seed === undefined
        ? currentConfig.seed
        : normalizeThemeSeed(config.seed) ?? currentConfig.seed
    const mode = config.mode === undefined
        ? currentConfig.mode
        : isThemeMode(config.mode)
            ? config.mode
            : currentConfig.mode

    currentConfig = { seed, mode }
    writeThemeConfigCookie(currentConfig)
    controller?.update(currentConfig)

    for (const listener of listeners) {
        listener({ ...currentConfig })
    }
}
