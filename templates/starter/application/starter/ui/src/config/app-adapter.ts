import { AxiosHTTPClient, MAdapter, type HTTPClient, type HTTPClientOptions, type UINode } from "mfront"
import type { UIAdapterData } from "mfront-ui"

export default class AppAdapter extends MAdapter<UIAdapterData> {
    override setCentralUI(): UINode {
        return null
    }

    override setSuspense(): UINode {
        return "Loading…"
    }

    override setUIAdapter(): UIAdapterData {
        return {}
    }

    override setHTTPClient(options: HTTPClientOptions): HTTPClient {
        return new AxiosHTTPClient(options)
    }
}
