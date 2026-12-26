import type { MRoute } from "mfront"
import { loadPage } from "mfront-ui"

const WelcomePage = loadPage(() => import("./welcome-page"))

export default class LandingUr {
    static registerRoute(route: MRoute) {
        route.addPublicRoute({ url: "/", component: WelcomePage })
    }
}
