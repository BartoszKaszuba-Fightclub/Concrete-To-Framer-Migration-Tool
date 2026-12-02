# Server API

Project id: `B64kxxljgwceYGrBUPBt`. Branch id: `rry31keix`, title `probe-server-api-2026-12-01`, base `main`.

`createBranch({ title: "probe-server-api-2026-12-01" })` returned that branch, `switch()` ran, and `getActiveBranch()` matched it before any create. `publish()` ran on that branch. `deploy` was not called. New nodes and the collection use the `probe-api-` prefix. `disconnect` ran in `finally`.

`ManagedCollection` has no method that returns a slug or field values. `Collection.getItems` does, and that is what the reads below used.

## API-1

Call: `framer.getManagedCollections()`, then `framer.createManagedCollection("probe-api-items")`, then `framer.getManagedCollections()` again.

Result: before `[]`. Created `{ id: "eQ67sykkT", name: "probe-api-items" }`. After `[{ id: "eQ67sykkT", name: "probe-api-items" }]`.

Image: `evidence/server-api/images/API-1.png`

## API-2

Call: `collection.setFields` with `title` string and `note` string, then `collection.addItems` for id `probe-api-item`, slug `probe-api-item`, title `Alpha`, note `One`.

Result: no throw.

Image: `evidence/server-api/images/API-2.png`

## API-3

Call: `framer.getCollection(id).getItems()`.

Result: id `probe-api-item`, node id `M5Uf5G9RQUk7iJraBVSXFwF`, slug `probe-api-item`, title `Alpha`, note `One`.

Image: `evidence/server-api/images/API-3.png`

## API-4

Call: `collection.addItems` again with the same id, slug `probe-api-item-renamed`, note `Two`, then `getItems`.

Result: before slug `probe-api-item`, note `One`. After slug `probe-api-item-renamed`, title still `Alpha`, note `Two`.

Image: `evidence/server-api/images/API-4.png`

## API-5

Call: `collection.setFields` keeping ids `title` and `note`, changing `note` from string to number, then `getFields`.

Result: before `title` string and `note` string. After `title` string and `note` number.

Image: `evidence/server-api/images/API-5.png`

## API-6

Call: `collection.addItems` twice with id `probe-api-sync`, slug `probe-api-sync`, title `Sync`, note `Same`. Count from `getItemIds` after each call.

Result: first 97 ms, count 2, no error. Second 95 ms, count 2, no error.

Image: `evidence/server-api/images/API-6.png`

## API-7

Call: `framer.createDesignPage("probe-api-canvas")`, then `framer.createFrameNode` on that page, then `framer.getNode`.

Result: node `zHXCwq97m`, name `probe-api-frame`, type `FrameNode`.

Image: `evidence/server-api/images/API-7.png`

## API-8

Call: `framer.createFrameNode` child `probe-api-child` on that frame, then `node.getChildren()`.

Result: one child, id `kr8xPvNia`, name `probe-api-child`, type `FrameNode`.

Image: `evidence/server-api/images/API-8.png`

## API-9

Call: `node.getRect()`.

Result: `{ x: 0, y: 0, width: 240, height: 140 }`.

Image: `evidence/server-api/images/API-9.png`

## API-10

```
{
  "createLocale": {
    "called": false,
    "existing": {
      "id": "l44URWyG8",
      "code": "nl",
      "slug": "nl",
      "name": "probe-api-Dutch"
    }
  },
  "setLocalizationData": {
    "called": false,
    "reason": "Dutch value already present for locale l44URWyG8"
  },
  "readBack": {
    "groupId": "b6N36TWEv",
    "groupName": "Probe Api Locale",
    "sourceId": "2eGOoo1gm7ichd2UcfyY3W",
    "sourceValue": "<p dir=\"auto\">probe-api hello</p>",
    "localeValue": {
      "status": "done",
      "value": "<p dir=\"auto\">probe-api hallo</p>"
    }
  },
  "error": null
}
```

Image: `evidence/server-api/images/API-10.png`

## API-11

Call: `framer.publish()` while `rry31keix` was active.

Result: deployment `a32c23a25`, status `optimizing`. Hostnames `enchanting-whoever-200188--rry31keix.framer.app` (branch) and `enchanting-whoever-200188-a32c23a25.framer.app` (version). The image is that branch preview at `/probe-api-locale`. It shows `probe-api hello`, the text that was published.

Image: `evidence/server-api/images/API-11.png`

## API-12

Call: `frame.setAttributes({ name: "probe-api-frame-renamed" })`, then `framer.getChangedPaths()`. `typeof framer.getChangedPaths` was `function`.

Result: the frame name read back as `probe-api-frame-renamed`. Paths: added `/` and `/probe-api-locale`, removed none, modified none.

Image: `evidence/server-api/images/API-12.png`

## API-13

Call: `collection.addItems` in batches of 1, 5, and 20, ids `probe-api-batch-<size>-<n>`.

Result:

| Size | ms | Count after | Error | Ids |
| --- | --- | --- | --- | --- |
| 1 | 94 | 3 | none | `probe-api-batch-1-1` |
| 5 | 96 | 8 | none | `probe-api-batch-5-1` through `probe-api-batch-5-5` |
| 20 | 99 | 28 | none | `probe-api-batch-20-1` through `probe-api-batch-20-20` |

Image: `evidence/server-api/images/API-13.png`
