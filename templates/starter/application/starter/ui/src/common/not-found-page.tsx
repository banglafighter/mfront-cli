import { useRouteNav } from "mfront"

export default function NotFoundPage() {
    const { navigate } = useRouteNav()
    return (
        <>
            <h1>Page not found</h1>
            <button type="button" onClick={() => navigate("/")}>Back to home</button>
        </>
    )
}
