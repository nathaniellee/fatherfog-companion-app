import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateId } from './id'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

const realCrypto = globalThis.crypto

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('generateId', () => {
  it('delegates to crypto.randomUUID when available', () => {
    const randomUUID = vi.fn(() => '11111111-2222-4333-8444-555555555555' as const)
    vi.stubGlobal('crypto', {
      randomUUID,
      getRandomValues: realCrypto.getRandomValues.bind(realCrypto),
    })

    expect(generateId()).toBe('11111111-2222-4333-8444-555555555555')
    expect(randomUUID).toHaveBeenCalledOnce()
  })

  describe('without crypto.randomUUID (non-secure context)', () => {
    const stubInsecureCrypto = () => {
      const getRandomValues = vi.fn((array: Uint8Array<ArrayBuffer>) =>
        realCrypto.getRandomValues(array),
      )
      vi.stubGlobal('crypto', { randomUUID: undefined, getRandomValues })
      return getRandomValues
    }

    it('falls back to crypto.getRandomValues and returns a valid v4 UUID', () => {
      const getRandomValues = stubInsecureCrypto()

      const id = generateId()

      expect(getRandomValues).toHaveBeenCalledOnce()
      expect(id).toMatch(UUID_V4)
    })

    it('sets version and variant bits even when random bytes are all ones or zeros', () => {
      for (const fill of [0x00, 0xff]) {
        vi.stubGlobal('crypto', {
          randomUUID: undefined,
          getRandomValues: <T extends ArrayBufferView>(array: T) => {
            new Uint8Array(array.buffer).fill(fill)
            return array
          },
        })
        expect(generateId()).toMatch(UUID_V4)
      }
    })

    it('returns unique ids across consecutive calls', () => {
      stubInsecureCrypto()

      const ids = Array.from({ length: 1000 }, () => generateId())

      for (const id of ids) expect(id).toMatch(UUID_V4)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })
})
