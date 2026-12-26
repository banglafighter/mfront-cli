import { env, EnvKey, type MConfig } from "mfront"

export default class AppConfig implements MConfig {
    defaultTitle = "MFront Starter"
    apiBaseUrl = env.string(EnvKey.API_BASE_URL, "/")
}
