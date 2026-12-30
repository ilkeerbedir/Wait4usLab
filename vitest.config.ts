import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
export default defineConfig({
  resolve: { alias: { '@shared': resolve('src/shared') } },
  test: { include: ['test/unit/**/*.test.ts'], testTimeout: 60000, hookTimeout: 240000, fileParallelism: false }
})
