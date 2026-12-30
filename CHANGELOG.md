# Changelog

<!-- Changelog created using the [Simple Changelog](https://marketplace.visualstudio.com/items?itemName=tobiaswaelde.vscode-simple-changelog) extension for VS Code. -->

## [1.2.1] - 2026-12-30
### Security
- The Immich API key no longer shows up in the logs if a request to Immich fails. Renew your API key if you shared logs of an earlier version.

### Fixed
- Recursive sync no longer includes sibling folders that share the same name prefix (e.g. `photos/2024-private` for `photos/2024`)
- Folders are reported as failed if Immich rejects assets (e.g. because of missing permissions)
- The app no longer crashes on the first start if the config file does not exist
- An invalid config file is reported with a readable error message, and invalid JSON no longer stops the app
- Connection and permission errors are no longer reported as "Album not found"
- The health endpoint and the API documentation contain the app name and version again
- Correct the documented default values and the Docker Compose examples

## [1.2.0] - 2026-12-28
### Changed
- Run on Node.js 26 LTS
- Update all dependencies, including NestJS 12 and Zod 4
- Start the app from `dist/main.js` instead of the bundled `build/index.js`
- Config file validation only accepts valid RFC UUIDs as `albumId`

### Fixed
- Load the assets of the Swagger UI again

## [1.1.1] - 2026-11-16
### Fixed
- Rebuild the Docker image with patched Alpine packages and without npm

## [1.1.0] - 2025-09-10
### Added
- `SYNC_ON_START` environment variable to run initial sync on start

## [1.0.0] - 2025-05-24
### Added
- Add config file validation with detailed error messages
- Define sync time using a CRON expression
- Add Docker health check
- Add endpoint for manual sync
- Add API documentation using Swagger