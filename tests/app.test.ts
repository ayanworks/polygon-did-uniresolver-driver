import { afterAll, beforeAll, describe, expect, it } from "bun:test"
import type { Server } from "node:http"
import { createApp } from "../src/index.ts"

let server: Server
let baseUrl: string

beforeAll(async () => {
  server = createApp().listen(0, "127.0.0.1")
  await new Promise<void>((resolve, reject) => {
    if (server.listening) {
      resolve()
      return
    }
    server.once("listening", () => resolve())
    server.once("error", reject)
  })

  const address = server.address()
  if (address === null || typeof address === "string") {
    throw new Error("expected the test server to listen on a TCP port")
  }
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

describe("universal resolver HTTP interface", () => {
  it("serves the DID route without ESM/Express wiring errors", async () => {
    const response = await fetch(
      `${baseUrl}/1.0/identifiers/did:polygon:testnet:invalid`
    )

    // An invalid DID fails validation in the resolver and is handled by the
    // route's catch block. Reaching the catch means the ESM resolver loaded,
    // the Express 5 route matched, and did-resolver v6 was invoked.
    expect(response.status).toBe(404)
    expect(await response.text()).toBe("Not Found")
  })

  it("leaves unrelated paths to Express", async () => {
    const response = await fetch(`${baseUrl}/not-a-resolver-route`)
    expect(response.status).toBe(404)
  })
})
