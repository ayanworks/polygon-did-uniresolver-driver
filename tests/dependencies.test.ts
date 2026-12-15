import { describe, expect, it } from "bun:test"

const packageJson = JSON.parse(
  await Bun.file(new URL("../package.json", import.meta.url)).text()
)
const lockfileText = await Bun.file(
  new URL("../bun.lock", import.meta.url)
).text()
// bun.lock is JSONC: it allows trailing commas.
const lockfile = JSON.parse(lockfileText.replace(/,\s*([}\]])/g, "$1"))

function resolvedVersion(name: string): string | undefined {
  return lockfile.packages[name]?.[0]?.split("@").pop()
}

function isAtLeast(version: string, minimum: string): boolean {
  const actual = version.split(".").map(Number)
  const required = minimum.split(".").map(Number)

  for (let index = 0; index < 3; index++) {
    const left = actual[index] ?? 0
    const right = required[index] ?? 0
    if (left !== right) return left > right
  }
  return true
}

describe("dependency migration", () => {
  it("uses Bun for every lifecycle script and pins the package manager", () => {
    expect(packageJson.packageManager).toMatch(/^bun@\d/)

    for (const script of ["start", "build", "dev"]) {
      expect(packageJson.scripts[script]).toContain("bun")
    }
    expect(packageJson.scripts.compile).toBeDefined()
    expect(packageJson.scripts.clean).toBeDefined()
    expect(JSON.stringify(packageJson.scripts)).not.toMatch(/yarn|npm/)
    expect(JSON.stringify(packageJson)).not.toContain("yarn")
    expect(packageJson.overrides?.ws).toBe("^8.23.0")
  })

  it("upgraded the direct dependencies off the vulnerable versions", () => {
    expect(isAtLeast(resolvedVersion("@ayanworks/polygon-did-resolver")!, "1.0.3")).toBe(true)
    expect(isAtLeast(resolvedVersion("express")!, "5.0.0")).toBe(true)
    expect(isAtLeast(resolvedVersion("did-resolver")!, "6.0.0")).toBe(true)
  })

  it("removed ethers v5's unpatchable crypto stack", () => {
    expect(resolvedVersion("ethers")?.startsWith("6.")).toBe(true)
    expect(lockfile.packages.elliptic).toBeUndefined()
    expect(lockfile.packages["bn.js"]).toBeUndefined()

    const ws = resolvedVersion("ws")
    expect(ws).toBeDefined()
    expect(isAtLeast(ws!, "8.23.0")).toBe(true)
  })

  it("no longer installs the test-time dependency removed with ts-node", () => {
    expect(lockfile.packages["ts-node"]).toBeUndefined()
    expect(lockfile.packages.diff).toBeUndefined()
  })
})
