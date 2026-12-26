import { MAdapter, type MRegistry } from "mfront"
import AppConfig from "./app-config"
import AppRoute from "./app-route"

export default class AppRegistry implements MRegistry<AppConfig> {
    readonly config = new AppConfig()
    readonly route = new AppRoute()
    readonly adapter = new MAdapter()
}
