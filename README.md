# solc-version

[![Node.js CI](https://github.com/alincode/solc-version/actions/workflows/node.js.yml/badge.svg)](https://github.com/alincode/solc-version/actions/workflows/node.js.yml)
[![codecov](https://codecov.io/gh/alincode/solc-version/branch/master/graph/badge.svg)](https://codecov.io/gh/alincode/solc-version)
![npm downloads](https://img.shields.io/npm/dt/solc-version.svg)

List the available Solidity compiler (solc) versions and resolve a version name to the URL of its `soljson` build.

The compiler list comes from [binaries.soliditylang.org](https://binaries.soliditylang.org/bin/list.json), the official host for solc builds.

## Requirements

- Node.js 20 or later, or a modern browser. Both provide the `fetch` API this package uses.

## Install

```sh
npm install solc-version
```

## Usage

### `versions([list], [options])`

Returns every available version, grouped and sorted newest first.

```js
const { versions } = require('solc-version')

const { releases, nightly, prereleases, all } = await versions()

releases[0] // e.g. 'v0.8.39-stable-2026.11.18'
nightly[0] // e.g. 'v0.9.0-nightly-2026.12.07'
prereleases[0] // e.g. 'v0.9.0-pre.1'
```

Version names look like this:

| Kind        | Example                     |
| ----------- | --------------------------- |
| Release     | `v0.8.39-stable-2026.11.18` |
| Nightly     | `v0.9.0-nightly-2026.12.07` |
| Pre-release | `v0.9.0-pre.1`              |

`list.json` does not record release dates, so a release is labelled with the date of the last nightly build before it.

### `versionsSkipVersion5([list], [options])`

Same as `versions()`, but only returns 0.4.x and older.

```js
const { versionsSkipVersion5 } = require('solc-version')

const { releases } = await versionsSkipVersion5()
releases[0] // 'v0.4.26-stable-2018.09.25'
```

### `version2url(version, [list], [options])`

Returns the URL of the `soljson` build for a version name. You can also pass one of these aliases:

- `'stable'`: the latest release
- `'nightly'`: the latest nightly build
- `'latest'`: the most recent build of any kind

```js
const { version2url } = require('solc-version')

await version2url('v0.4.25-stable-2018.09.13')
// 'https://binaries.soliditylang.org/bin/soljson-v0.4.25+commit.59dbf8f1.js'

await version2url('stable')
```

It throws `unknown version: <name>` if the version is not in the list.

### Passing your own list

Every function accepts a `list` argument, either as a JSON string or as a parsed object. When given, no network request is made.

```js
const fs = require('node:fs')
const { versions, version2url } = require('solc-version')

const list = fs.readFileSync('./list.json', 'utf8')
const { releases } = await versions(list)
const url = await version2url('stable', list)
```

### Options

| Option    | Default                                   | Description                                           |
| --------- | ----------------------------------------- | ----------------------------------------------------- |
| `baseURL` | `'https://binaries.soliditylang.org/bin'` | Where `list.json` and the builds are downloaded from. |
| `fetch`   | `globalThis.fetch`                        | A custom `fetch` implementation.                      |

```js
await version2url('stable', undefined, { baseURL: 'https://solc-bin.ethereum.org/bin' })
```

### Caching

The downloaded list is cached in memory for the lifetime of the process, one copy per `baseURL`. Call `clearCache()` to download it again.

```js
const { clearCache } = require('solc-version')
clearCache()
```

## Migrating from 1.x

- The default host changed from `solc-bin.ethereum.org` to `binaries.soliditylang.org`. Pass `{ baseURL: 'https://solc-bin.ethereum.org/bin' }` to keep the old URLs.
- The `ajax-caching` dependency was removed. The list is no longer cached in IndexedDB between page loads, and no DOM shims are needed in Node.js.
- The prebuilt browser bundle `lib/index.js` is no longer shipped. Use a bundler instead.
- Pre-release builds are now named like `v0.9.0-pre.1` and listed under `prereleases`. Before, they were listed as nightlies with an empty date.
- `version2url('nightly')` now returns the latest nightly build. Before, it returned the latest build of any kind, which is what `'latest'` does.
- `versionsSkipVersion5()` now also excludes 0.9.x and later, and accepts `list` and `options` like the other functions.

## Development

Development needs Node.js 22 or later (see `.tool-versions`).

```sh
npm install
npm test              # offline tests using test/fixtures/list.json
npm run test:online   # also checks the live list
npm run lint
npm run coverage
```

To refresh the test fixture, download https://binaries.soliditylang.org/bin/list.json to `test/fixtures/list.json` and update the expected versions in the tests.

## Releasing

Releases are published to npm by `.github/workflows/publish.yml` using [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is stored in the repository.

1. Bump `version` in `package.json` (for example with `npm version patch`) and push the commit and tag.
2. Create a GitHub release for that tag. Publishing the release runs the workflow, which tests the package and runs `npm publish`.

The trusted publisher is configured once on npmjs.com under the package's settings: GitHub Actions, user `alincode`, repository `solc-version`, workflow `publish.yml`.

## License

MIT © [alincode](https://github.com/alincode/solc-version)
