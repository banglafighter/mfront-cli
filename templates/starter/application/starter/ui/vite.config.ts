import { createViteConfig } from 'mfront-config/vite'
import config from './mfront.config.ts'

export default createViteConfig({ ...config, root: import.meta.dirname })
