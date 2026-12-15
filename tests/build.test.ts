import { describe, expect, it } from "bun:test"
import { app } from "../build/index.js"

describe("compiled output", () => {
  it("emits loadable ESM that exports the app without starting a server", () => {
    expect(typeof app).toBe("function")
    expect(typeof app.listen).toBe("function")
  })

  it("does not fall back to CommonJS requires", async () => {
    const source = await Bun.file(
      new URL("../build/index.js", import.meta.url)
    ).text()

    expect(source).toContain('import express from "express"')
    expect(source).not.toContain("require(")
  })
})
