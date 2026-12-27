export interface Repository {
    url: string
}

export interface DependencyGroup {
    name: string
    dir: string
    status: "active" | "inactive"
    module?: {
        sourceDir: { name: string }[]
        script: string[]
    }
    clone?: {
        script: string[]
        branch: string
        repo: Repository[]
    }
}

export interface Manifest {
    name: string
    startScript: string[]
    dependencies: DependencyGroup[]
    endScript: string[]
}
