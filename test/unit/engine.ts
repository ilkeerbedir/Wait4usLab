import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { findEngines } from '../../src/judge/detect'
import { Engine } from '../../src/judge/engine'

/** The engine of the tests: MATLAB or Octave from the PATH, or the file named in W4U_ENGINE. */
export class TestEngine {
  private engine: Engine | null = null
  starts = 0
  async get(): Promise<Engine> {
    if (this.engine?.alive) return this.engine
    const own = process.env.W4U_ENGINE ?? '', matlab = /matlab(\.exe)?$/i.test(own)
    const choice = (await findEngines(matlab ? own : '', matlab ? '' : own)).find(c => !own || c.path === resolve(own))
    if (!choice) throw new Error('no MATLAB or Octave found, set W4U_ENGINE')
    this.engine = new Engine(choice, mkdtempSync(join(tmpdir(), 'w4u-')), resolve('engine/w4u_server.m'))
    await this.engine.start(); this.starts++
    return this.engine
  }
  close(): void { this.engine?.stopNow() }
}
