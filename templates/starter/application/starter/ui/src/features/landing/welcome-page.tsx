import { useEffect, useHTTPClient, useState } from "mfront"

export default function WelcomePage() {
    const http = useHTTPClient()
    const [message, setMessage] = useState("")

    useEffect(() => {
        const task = http.call<{ message: string }>("/welcome.json", {
            baseURL: "/",
            onSuccess: data => setMessage(data.message),
            onError: () => setMessage("Could not load the welcome message."),
        })
        return () => task.cancel()
    }, [http])

    return (
        <>
            <h1>Welcome to MFront</h1>
            <p aria-live="polite">{message}</p>
        </>
    )
}
