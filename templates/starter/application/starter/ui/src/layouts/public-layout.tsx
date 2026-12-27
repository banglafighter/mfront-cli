import { useAppContext } from "mfront"
import { PageSlot } from "mfront-ui"

export default function PublicLayout() {
    const { config, loadingCount } = useAppContext()
    return (
        <>
            <header>
                <strong>{config.defaultTitle}</strong>
                {loadingCount > 0 && <span role="status">Loading…</span>}
            </header>
            <main>
                <PageSlot fallback={<p role="status">Loading…</p>} />
            </main>
        </>
    )
}
