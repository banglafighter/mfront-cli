import { catalog } from "mfront-config/catalog.mjs"

export const hooks = {
    updateConfig(config) {
        config.catalogs ??= {}
        config.catalogs.default = {
            ...catalog,
            ...config.catalogs.default
        }
        return config
    }
}
