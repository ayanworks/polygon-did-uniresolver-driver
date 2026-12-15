import { describe, expect, it } from "bun:test"
import { getResolver } from "@ayanworks/polygon-did-resolver"
import { Resolver } from "did-resolver"

describe("resolver stack compatibility", () => {
  it("exposes a polygon registry accepted by did-resolver v6", () => {
    const registry = getResolver()

    expect(Object.keys(registry)).toEqual(["polygon"])
    expect(typeof registry.polygon).toBe("function")

    const resolver = new Resolver(registry)
    expect(typeof resolver.resolve).toBe("function")
  })

  it("rejects malformed DIDs before attempting any RPC call", async () => {
    const resolver = new Resolver(getResolver())

    await expect(
      resolver.resolve("did:polygon:testnet:invalid")
    ).rejects.toThrow("invalid did provided")
  })
})
