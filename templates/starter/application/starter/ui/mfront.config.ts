import { defineConfig } from "mfront-config"

export default defineConfig({
    name: "starter",
    open: true,
    platforms: {
        web: { port: 1204, buildDir: "dist" },
    },
})
