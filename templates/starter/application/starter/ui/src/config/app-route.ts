import { MRoute } from "mfront"
import NotFoundPage from "../common/not-found-page"
import LandingUr from "../features/landing/landing-ur"
import PublicLayout from "../layouts/public-layout"

export default class AppRoute extends MRoute {
    override setDefaultLayout() {
        return PublicLayout
    }

    override setNotFoundPage() {
        return NotFoundPage
    }

    override registerRoute(route: MRoute) {
        LandingUr.registerRoute(route)
    }
}
