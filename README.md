# Polygon DID Driver

Driver exposing resolution functionality for the did:polygon method through an interface compatible with the DIF Universal Resolver service.

The latest published version of this Dockerized service is used by the deployed dev instance of the aforementioned Universal Resolver service.

## Example DID

```sh
did:polygon:testnet:0x50e775B5c3050e8B2Cfa404C3dE95ab97E43e771
```

## Build and Run (Docker)

```sh
docker build -f ./docker/Dockerfile . -t ayanworks/driver-did-polygon
docker run -p 8080:8080 ayanworks/driver-did-polygon
curl -X GET http://localhost:8080/1.0/identifiers/did:polygon:testnet:0x50e775B5c3050e8B2Cfa404C3dE95ab97E43e771
```

## Build and Run (Bun)

Dependencies and the runtime are managed with [Bun](https://bun.sh). The required version is pinned in the `packageManager` field of `package.json`.

```sh
bun install --frozen-lockfile  # install exactly what bun.lock pins
bun run dev                    # run directly from src/ with Bun's TypeScript loader
```

To compile and run the built service:

```sh
bun run build
bun run start
```

The service listens on port `8080`. The endpoint is `GET /1.0/identifiers/:did`.

## Tests

```sh
bun run test
```

This rebuilds the service and runs the Bun test suite, which checks the HTTP interface, resolver compatibility, the compiled ESM output, and the pinned dependency graph that fixed the security alerts.

## Dependency management

- `bun.lock` is the committed lockfile; use `bun install` / `bun update` and commit the resulting lockfile changes.
- Do not use `yarn` or `npm` — they will create a different lockfile and can undo the pinned transitive versions.
- `bun audit` checks installed packages against the GitHub advisory database.
