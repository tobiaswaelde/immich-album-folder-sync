# Immich Album-Folder Sync

![Docker Build](https://github.com/tobiaswaelde/immich-album-folder-sync/actions/workflows/test-build.yml/badge.svg)
![Release](https://github.com/tobiaswaelde/immich-album-folder-sync/actions/workflows/release.yml/badge.svg)
![Version](https://img.shields.io/github/v/tag/tobiaswaelde/immich-album-folder-sync?label=version)

This script helps keeping your [Immich](https://immich.app/) Albums in sync with your folders from external libraries.

If you are missing a feature or having trouble setting it up, feel free to create an issue.


## 📚 Table Of Contents <!-- omit in toc -->
- [✨ Features](#-features)
- [⚙️ Configuration](#️-configuration)
  - [🌍 Environment Variables](#-environment-variables)
  - [🛠️ Config File](#️-config-file)
- [🚀 Deployment](#-deployment)
  - [🐋 Extending Immich Stack](#-extending-immich-stack)
- [📡 API](#-api)
- [📦 Changelog](#-changelog)
- [🔖 Releases](#-releases)


## ✨ Features

- 🗂️ Automatically adds the assets of your folders to Immich albums
- 🔁 Recursive sync support
- ⏱️ Cron-based sync scheduling
- 🐋 Dockerized for easy deployment


## ⚙️ Configuration

### 🌍 Environment Variables
| Variable       | Type   | Required | Default Value | Description                                                                                  |
| -------------- | ------ | -------- | ------------- | -------------------------------------------------------------------------------------------- |
| PORT           | number | no       | `3001`        | The port where the webserver runs on.                                                        |
| IMMICH_API_URL | string | yes      |               | Base URL to your Immich server (e.g. `'https://immich.domain.com'`)                          |
| IMMICH_API_KEY | string | yes      |               | Immich [API Key](https://immich.app/docs/features/command-line-interface#obtain-the-api-key) |
| SYNC_CRON      | string | no       | `'0 * * * *'` | Cron expression to sync (Default: every hour)                                                |
| SYNC_ON_START  | bool   | no       | `true`        | If `true`, run initial sync on start                                                         |



### 🛠️ Config File
In the config file (`/app/config/folders.json`) you can define multiple album-folder pairs. The comments below are only for explanation: the file has to be plain JSON without comments.

```jsonc
[
  {
    "path": "path/to/your/folder", // omit trailing '/'
    "albumId": "00000000-0000-0000-0000-000000000000",
    "recursive": true // include subfolders (default)
  },
  // ... (more album-folder pairs)
]
```

| Property    | Required | Description                                                                                                 |
| ----------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `path`      | yes      | Full path to a [folder](https://immich.app/docs/features/folder-view/), without leading or trailing `/`.    |
| `albumId`   | yes      | The UUID in the URL when you open an album .                                                                |
| `recursive` | no       | If `true` (default), assets from subfolders are added as well. Set to `false` to only add the folder itself. |

> [!NOTE]
> The sync only adds assets. Assets that are removed from a folder stay in the album.

> [!TIP]
> If an album is not found, a warning will get logged to the console and the sync continues with the next folder pair.

> [!TIP]
> If a folder does not exist, a warning will get logged to the console and the sync continues with the next folder pair.


## 🚀 Deployment

### 🐋 Extending Immich Stack
The easiest way to deploy the tool is to extend your existing Immich `compose.yaml`.
```yaml
services:
  # ... (db, immich server, redis)

  immich-album-folder-sync:
    container_name: immich-album-folder-sync
    image: ghcr.io/tobiaswaelde/immich-album-folder-sync
    restart: always
    depends_on:
      - immich-server
    ports:
      - 127.0.0.1:3001:3001 # optional, to access the API
    volumes:
      - ./data/config:/app/config
    environment:
      IMMICH_API_URL: https://immich.domain.com
      IMMICH_API_KEY: your-immich-api-key
      SYNC_CRON: '0 * * * *'
```


## 📡 API

If the port is published, you can access the API documentation after deployment at [`http://localhost:3001/api`](http://localhost:3001/api).

> [!WARNING]
> The API has no authentication. Only publish the port to networks you trust.


## 📦 Changelog

See the [CHANGELOG.md](./CHANGELOG.md) for details on what’s new in recent versions.


## 🔖 Releases

Releases are automated with [Changesets](https://changesets.dev):

1. Run `pnpm changeset` for every change that should be released, and commit the generated file together with the change.
2. Once it is merged into `main`, a pull request `chore: prepare release` gets created. It raises the version, updates the changelog and collects further changesets until it is merged.
3. Merging this pull request runs the tests, publishes the Docker image and creates the tag and the GitHub release.
