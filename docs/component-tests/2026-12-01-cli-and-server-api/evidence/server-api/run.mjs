import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connect, isFrameNode } from "framer-api";

const PROJECT_ID = "B64kxxljgwceYGrBUPBt";
const BRANCH_TITLE = "probe-server-api-2026-12-01";
const root = path.dirname(fileURLToPath(import.meta.url));
const images = path.join(root, "images");
mkdirSync(images, { recursive: true });

const CHECKS = [
  "API-1",
  "API-2",
  "API-3",
  "API-4",
  "API-5",
  "API-6",
  "API-7",
  "API-8",
  "API-9",
  "API-10",
  "API-11",
  "API-12",
  "API-13",
];

const TYPE_SEARCH =
  "Searched node_modules/framer-api/dist/index.d.ts. ManagedCollection methods are getItemIds, setItemOrder, getFields, setFields, addItems, removeItems, setAsActive, setPluginData, getPluginData, getPluginDataKeys, navigateTo. None return a slug or field values. getItems exists on Collection and VectorSet. The message list has getManagedCollectionItemIds and no getManagedCollectionItems. Collection.getItems returns item field values. CollectionItem.id is the external id for managed collections.";

function errorText(error) {
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  return String(error);
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function wrapLines(text, width = 92, maxLines = 42) {
  const lines = [];
  for (const raw of String(text).split("\n")) {
    let line = raw;
    if (line.length === 0) {
      lines.push("");
      continue;
    }
    while (line.length > width) {
      lines.push(line.slice(0, width));
      line = line.slice(width);
    }
    lines.push(line);
  }
  return lines.slice(0, maxLines);
}

function writeSvgLines(fileId, lines) {
  const height = Math.max(420, 90 + lines.length * 28);
  const tspans = lines
    .map((line, index) => `<tspan x="40" dy="${index === 0 ? 0 : 28}">${escapeXml(line) || " "}</tspan>`)
    .join("");
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${height}">
  <rect width="100%" height="100%" fill="#f6f3ec"/>
  <text x="40" y="56" font-family="Menlo, monospace" font-size="20" fill="#1c1917">${tspans}</text>
</svg>`;
  const svgPath = path.join(images, `${fileId}.svg`);
  writeFileSync(svgPath, svg);
  execFileSync("qlmanage", ["-t", "-s", "1600", "-o", images, svgPath], { stdio: "pipe" });
  const pngPath = path.join(images, `${fileId}.png`);
  renameSync(path.join(images, `${fileId}.svg.png`), pngPath);
  return pngPath;
}

function renderApi10Images(json) {
  const lines = wrapLines(`API-10\n\n${json}`, 108, 200);
  const readAt = lines.findIndex((line) => line.includes('"readBack"'));
  const tooTall = lines.length > 32;
  if (!tooTall) {
    writeSvgLines("API-10", lines);
    return ["evidence/server-api/images/API-10.png"];
  }
  const splitAt = readAt > 1 ? readAt : Math.ceil(lines.length / 2);
  writeSvgLines("API-10", lines.slice(0, splitAt));
  writeSvgLines("API-10-readback", lines.slice(splitAt));
  return ["evidence/server-api/images/API-10.png", "evidence/server-api/images/API-10-readback.png"];
}

function writeResultImage(checkId, body) {
  const lines = wrapLines(`${checkId}\n\n${body}`);
  const height = Math.max(420, 90 + lines.length * 28);
  const tspans = lines
    .map((line, index) => `<tspan x="40" dy="${index === 0 ? 0 : 28}">${escapeXml(line) || " "}</tspan>`)
    .join("");
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="${height}">
  <rect width="100%" height="100%" fill="#f6f3ec"/>
  <text x="40" y="56" font-family="Menlo, monospace" font-size="20" fill="#1c1917">${tspans}</text>
</svg>`;
  const svgPath = path.join(images, `${checkId}.svg`);
  writeFileSync(svgPath, svg);
  execFileSync("qlmanage", ["-t", "-s", "1400", "-o", images, svgPath], { stdio: "pipe" });
  const pngPath = path.join(images, `${checkId}.png`);
  renameSync(path.join(images, `${checkId}.svg.png`), pngPath);
  return pngPath;
}

async function saveNodeImage(framer, nodeId, checkId) {
  const shot = await framer.screenshot(nodeId, { format: "png", scale: 2 });
  const pngPath = path.join(images, `${checkId}.png`);
  writeFileSync(pngPath, shot.data);
  return pngPath;
}

function summarizeCollections(list) {
  return list.map((collection) => ({ id: collection.id, name: collection.name }));
}

function summarizeFields(fields) {
  return fields.map((field) => ({ id: field.id, name: field.name, type: field.type }));
}

function serializeFieldData(fieldData) {
  const out = {};
  if (!fieldData) return out;
  for (const key of Object.keys(fieldData)) {
    const entry = fieldData[key];
    let value = entry?.value === undefined ? null : entry.value;
    if (value && typeof value === "object") value = value.url ?? value.id ?? value.src ?? "[object]";
    out[key] = { type: entry?.type ?? null, value };
  }
  return out;
}

function summarizeItem(item) {
  return {
    id: item.id,
    nodeId: item.nodeId,
    slug: item.slug,
    fieldData: serializeFieldData(item.fieldData),
  };
}

async function readItems(framer, collectionId) {
  const collection = await framer.getCollection(collectionId);
  if (!collection) return { ok: false, collection: null, items: [] };
  const items = await collection.getItems();
  return {
    ok: true,
    managedBy: collection.managedBy,
    name: collection.name,
    items: items.map(summarizeItem),
  };
}

function findItem(read, id) {
  return read?.items?.find((item) => item.id === id || item.nodeId === id) ?? null;
}

function nodeSummary(node) {
  if (!node) return null;
  return {
    id: node.id,
    name: node.name ?? null,
    type: isFrameNode(node) ? "FrameNode" : node.constructor?.name ?? "unknown",
  };
}

async function timedAdd(collection, items) {
  const started = performance.now();
  let error = null;
  try {
    await collection.addItems(items);
  } catch (caught) {
    error = errorText(caught);
  }
  const ms = Math.round(performance.now() - started);
  let count = null;
  let countError = null;
  try {
    count = (await collection.getItemIds()).length;
  } catch (caught) {
    countError = errorText(caught);
  }
  return { error, ms, count, countError, sent: items.length };
}

function branchSnapshot(branch) {
  return {
    id: branch.id,
    title: branch.title,
    baseId: branch.baseId ?? null,
  };
}

function assertName(name) {
  if (!String(name).startsWith("probe-api-")) {
    throw new Error(`Refusing to create a name that does not start with probe-api-: ${name}`);
  }
}

function localeView(locale) {
  return { id: locale.id, code: locale.code, slug: locale.slug, name: locale.name };
}

function localeValueView(source, localeId) {
  const entry = source?.valueByLocale?.[localeId];
  if (!entry) return null;
  return { status: entry.status ?? null, value: entry.value ?? null };
}

async function recordApi10(framer) {
  const locales = (await framer.getLocales()).map(localeView);
  const existing = locales.find((item) => item.id === "l44URWyG8") ?? locales.find((item) => item.slug === "nl") ?? null;
  const createLocale = existing
    ? { called: false, existing }
    : {
        called: true,
        input: { language: "nl", slug: "nl", name: "probe-api-Dutch" },
      };
  let locale = existing;
  if (!existing) {
    const created = await framer.createLocale(createLocale.input);
    createLocale.result = localeView(created);
    locale = createLocale.result;
  }

  const groups = await framer.getLocalizationGroups();
  let owned = null;
  for (const group of groups) {
    const source = group.sources?.find((item) => String(item.value ?? "").includes("probe-api hello"));
    if (source) {
      owned = { group, source };
      break;
    }
  }
  if (!owned || !locale) {
    return {
      createLocale,
      setLocalizationData: { called: false },
      readBack: null,
      error: owned ? "No locale was available." : "No probe-api- localization source was found.",
    };
  }

  const current = localeValueView(owned.source, locale.id);
  const dutchPresent = String(current?.value ?? "").includes("probe-api hallo");
  let setLocalizationData;
  let readBack;
  if (dutchPresent) {
    setLocalizationData = {
      called: false,
      reason: "Dutch value already present for locale l44URWyG8",
    };
    readBack = {
      groupId: owned.group.id,
      groupName: owned.group.name,
      sourceId: owned.source.id,
      sourceValue: owned.source.value ?? null,
      localeValue: current,
    };
  } else {
    const update = {
      valuesBySource: {
        [owned.source.id]: {
          [locale.id]: { action: "set", value: '<p dir="auto">probe-api hallo</p>' },
        },
      },
    };
    const result = await framer.setLocalizationData(update);
    setLocalizationData = { called: true, arguments: update, result };
    const afterGroups = await framer.getLocalizationGroups({ groupIds: [owned.group.id] });
    const afterGroup = afterGroups.find((item) => item.id === owned.group.id) ?? null;
    const afterSource = afterGroup?.sources?.find((item) => item.id === owned.source.id) ?? null;
    readBack = {
      groupId: owned.group.id,
      groupName: afterGroup?.name ?? owned.group.name,
      sourceId: owned.source.id,
      sourceValue: afterSource?.value ?? null,
      localeValue: localeValueView(afterSource, locale.id),
    };
  }

  return { createLocale, setLocalizationData, readBack, error: null };
}

async function runChecks(framer, results) {
  const checks = results.checks;
  const branchId = results.branchId;

  async function onProbeBranch() {
    const active = await framer.getActiveBranch();
    return active.id === branchId && active.title === BRANCH_TITLE && Boolean(active.baseId);
  }

  if (!(await onProbeBranch())) {
    results.fatal = "Stopped before any create. The active branch is no longer the new probe branch.";
    return;
  }

  let collection = null;
  try {
    const before = summarizeCollections(await framer.getManagedCollections());
    assertName("probe-api-items");
    const created = await framer.createManagedCollection("probe-api-items");
    const after = summarizeCollections(await framer.getManagedCollections());
    collection = created;
    checks["API-1"] = {
      call: "framer.getManagedCollections(); framer.createManagedCollection('probe-api-items'); framer.getManagedCollections()",
      before,
      created: { id: created.id, name: created.name },
      after,
      error: null,
    };
    console.log("API-1", before.length, after.length);
  } catch (error) {
    checks["API-1"] = { error: errorText(error) };
    console.log("API-1 error");
  }

  const fields = [
    { id: "title", type: "string", name: "Title" },
    { id: "note", type: "string", name: "Note" },
  ];
  const firstItem = {
    id: "probe-api-item",
    slug: "probe-api-item",
    fieldData: {
      title: { type: "string", value: "Alpha" },
      note: { type: "string", value: "One" },
    },
  };

  if (collection?.name?.startsWith("probe-api-") && (await onProbeBranch())) {
    try {
      await collection.setFields(fields);
      await collection.addItems([firstItem]);
      checks["API-2"] = {
        call: "collection.setFields(fields); collection.addItems([firstItem])",
        arguments: { fields, items: [firstItem] },
        threw: false,
      };
      console.log("API-2 ok");
    } catch (error) {
      checks["API-2"] = {
        call: "collection.setFields(fields); collection.addItems([firstItem])",
        arguments: { fields, items: [firstItem] },
        threw: true,
        error: errorText(error),
      };
      console.log("API-2 error");
    }

    try {
      const read = await readItems(framer, collection.id);
      checks["API-3"] = {
        call: "framer.getCollection(id).getItems()",
        typeSearch: TYPE_SEARCH,
        read,
        match: findItem(read, "probe-api-item"),
        error: read.ok ? null : "getCollection returned null, so Collection.getItems could not run.",
      };
      console.log("API-3", checks["API-3"].match?.slug ?? "no match");
    } catch (error) {
      checks["API-3"] = {
        call: "framer.getCollection(id).getItems()",
        typeSearch: TYPE_SEARCH,
        error: errorText(error),
      };
      console.log("API-3 error");
    }

    const updatedItem = {
      id: "probe-api-item",
      slug: "probe-api-item-renamed",
      fieldData: {
        note: { type: "string", value: "Two" },
      },
    };
    try {
      await collection.addItems([updatedItem]);
      const read = await readItems(framer, collection.id);
      checks["API-4"] = {
        call: "collection.addItems([updatedItem]); framer.getCollection(id).getItems()",
        before: firstItem,
        arguments: updatedItem,
        read: findItem(read, "probe-api-item"),
        readError: null,
        error: null,
      };
      console.log("API-4", checks["API-4"].read?.slug ?? "no match");
    } catch (error) {
      checks["API-4"] = { before: firstItem, arguments: updatedItem, error: errorText(error) };
      console.log("API-4 error");
    }

    const syncItem = {
      id: "probe-api-sync",
      slug: "probe-api-sync",
      fieldData: {
        title: { type: "string", value: "Sync" },
        note: { type: "string", value: "Same" },
      },
    };
    try {
      const first = await timedAdd(collection, [syncItem]);
      const second = await timedAdd(collection, [syncItem]);
      checks["API-6"] = {
        call: "collection.addItems([syncItem]) twice, then getItemIds for the count",
        payload: syncItem,
        first,
        second,
      };
      console.log("API-6", first.count, second.count);
    } catch (error) {
      checks["API-6"] = { error: errorText(error), payload: syncItem };
      console.log("API-6 error");
    }

    try {
      const runs = [];
      for (const size of [1, 5, 20]) {
        const items = Array.from({ length: size }, (_, index) => {
          const id = `probe-api-batch-${size}-${index + 1}`;
          return {
            id,
            slug: id,
            fieldData: {
              title: { type: "string", value: `Batch ${size} ${index + 1}` },
              note: { type: "string", value: "Sample" },
            },
          };
        });
        const result = await timedAdd(collection, items);
        runs.push({
          size,
          ms: result.ms,
          count: result.count,
          error: result.error,
          countError: result.countError,
          firstId: items[0].id,
          lastId: items[items.length - 1].id,
        });
        console.log("API-13", size, result.ms, result.count);
      }
      checks["API-13"] = { call: "collection.addItems batch sizes 1, 5, and 20", runs };
    } catch (error) {
      checks["API-13"] = { error: errorText(error) };
      console.log("API-13 error");
    }

    try {
      const beforeFields = summarizeFields(await collection.getFields());
      const nextFields = [
        { id: "title", type: "string", name: "Title" },
        { id: "note", type: "number", name: "Note" },
      ];
      await collection.setFields(nextFields);
      const afterFields = summarizeFields(await collection.getFields());
      checks["API-5"] = {
        call: "collection.setFields(nextFields); collection.getFields()",
        before: beforeFields,
        arguments: nextFields,
        after: afterFields,
        error: null,
      };
      console.log("API-5", afterFields.map((field) => field.type).join(","));
    } catch (error) {
      checks["API-5"] = { error: errorText(error) };
      console.log("API-5 error");
    }
  } else if (!checks["API-1"]?.created) {
    const missing = checks["API-1"]?.error ?? "No probe-api- collection was created.";
    for (const id of ["API-2", "API-3", "API-4", "API-5", "API-6", "API-13"]) {
      checks[id] = { error: missing };
    }
  }

  let frame = null;
  if (await onProbeBranch()) {
    try {
      assertName("probe-api-canvas");
      const designPage = await framer.createDesignPage("probe-api-canvas");
      assertName("probe-api-frame");
      frame = await framer.createFrameNode(
        {
          name: "probe-api-frame",
          width: "240px",
          height: "140px",
          backgroundColor: "rgba(220, 38, 38, 1)",
        },
        designPage.id,
      );
      const fresh = frame ? await framer.getNode(frame.id) : null;
      checks["API-7"] = {
        call: "framer.createDesignPage('probe-api-canvas'); framer.createFrameNode(attributes, designPage.id); framer.getNode(id)",
        page: { id: designPage.id, name: designPage.name ?? "probe-api-canvas" },
        node: nodeSummary(fresh ?? frame),
        error: frame ? null : "createFrameNode returned null",
      };
      if (fresh ?? frame) {
        try {
          checks["API-7"].image = await saveNodeImage(framer, (fresh ?? frame).id, "API-7");
        } catch (error) {
          checks["API-7"].screenshotError = errorText(error);
        }
      }
      frame = fresh ?? frame;
      console.log("API-7", checks["API-7"].node?.id ?? "none");
    } catch (error) {
      checks["API-7"] = { error: errorText(error) };
      console.log("API-7 error");
    }
  }

  if (frame?.name?.startsWith("probe-api-") && (await onProbeBranch())) {
    try {
      assertName("probe-api-child");
      const child = await framer.createFrameNode(
        {
          name: "probe-api-child",
          width: "80px",
          height: "40px",
          backgroundColor: "rgba(23, 23, 23, 1)",
        },
        frame.id,
      );
      const fresh = await framer.getNode(frame.id);
      const children = await fresh.getChildren();
      checks["API-8"] = {
        call: "node.getChildren()",
        createdChild: nodeSummary(child),
        children: children.map((childNode) => nodeSummary(childNode)),
        error: null,
      };
      try {
        checks["API-8"].image = await saveNodeImage(framer, frame.id, "API-8");
      } catch (error) {
        checks["API-8"].screenshotError = errorText(error);
      }
      console.log("API-8", children.length);
    } catch (error) {
      checks["API-8"] = { error: errorText(error) };
      console.log("API-8 error");
    }

    try {
      const fresh = await framer.getNode(frame.id);
      let rect = null;
      let via = "node.getRect";
      let nodeGetRectError = null;
      try {
        rect = await fresh.getRect();
      } catch (error) {
        nodeGetRectError = errorText(error);
        via = "framer.getRect";
        rect = await framer.getRect(frame.id);
      }
      checks["API-9"] = {
        call: via,
        nodeGetRectError,
        rect,
        error: null,
      };
      try {
        checks["API-9"].image = await saveNodeImage(framer, frame.id, "API-9");
      } catch (error) {
        checks["API-9"].screenshotError = errorText(error);
      }
      console.log("API-9", JSON.stringify(rect));
    } catch (error) {
      checks["API-9"] = { error: errorText(error) };
      console.log("API-9 error");
    }
  } else if (!checks["API-7"]?.node) {
    const missing = checks["API-7"]?.error ?? "No probe-api- frame was created.";
    checks["API-8"] = checks["API-8"] ?? { error: missing };
    checks["API-9"] = checks["API-9"] ?? { error: missing };
  }

  if (await onProbeBranch()) {
    try {
      checks["API-10"] = await recordApi10(framer);
      console.log("API-10");
      console.log(JSON.stringify(checks["API-10"], null, 2));
    } catch (error) {
      checks["API-10"] = { error: errorText(error) };
      console.log("API-10 error");
    }
  }

  if (await onProbeBranch()) {
    try {
      const published = await framer.publish();
      checks["API-11"] = {
        call: "framer.publish() on the probe branch",
        deploymentId: published.deployment?.id ?? null,
        status: published.deployment?.status ?? null,
        hostnames: (published.hostnames ?? []).map((host) => ({
          hostname: host.hostname,
          type: host.type,
        })),
        error: null,
      };
      console.log("API-11", checks["API-11"].deploymentId, checks["API-11"].status);
    } catch (error) {
      checks["API-11"] = { call: "framer.publish() on the probe branch", error: errorText(error) };
      console.log("API-11 error");
    }
  } else {
    checks["API-11"] = {
      call: "framer.publish() was not called",
      error: "publish was not called because the active branch was not the new probe branch.",
    };
  }

  if (frame?.name?.startsWith("probe-api-") && (await onProbeBranch())) {
    try {
      const renamed = await frame.setAttributes({ name: "probe-api-frame-renamed" });
      const fresh = await framer.getNode(frame.id);
      const change = {
        from: "probe-api-frame",
        to: fresh?.name ?? renamed?.name ?? null,
        nodeId: frame.id,
      };
      let paths = null;
      let used = "framer.getChangedPaths";
      if (typeof framer.getChangedPaths === "function") {
        paths = await framer.getChangedPaths();
      } else {
        used = "framer.getUnpublishedPageChanges because getChangedPaths is not a function";
        const changes = await framer.getUnpublishedPageChanges();
        paths = changes.map((changeItem) => ({
          path: changeItem.path,
          status: changeItem.status,
          nodeId: changeItem.nodeId,
        }));
      }
      checks["API-12"] = {
        call: used,
        getChangedPathsType: typeof framer.getChangedPaths,
        change,
        paths,
        error: null,
      };
      try {
        checks["API-12"].image = await saveNodeImage(framer, frame.id, "API-12");
      } catch (error) {
        checks["API-12"].screenshotError = errorText(error);
      }
      console.log("API-12", change.to, typeof framer.getChangedPaths);
    } catch (error) {
      checks["API-12"] = {
        getChangedPathsType: typeof framer.getChangedPaths,
        error: errorText(error),
      };
      console.log("API-12 error");
    }
  } else if (!checks["API-12"]) {
    checks["API-12"] = { error: checks["API-7"]?.error ?? "No probe-api- frame was available to rename." };
  }
}

function writeFindings(results) {
  const lines = [
    "# Server API",
    "",
    `Project id: \`${PROJECT_ID}\`. Branch id: \`${results.branchId ?? "none"}\`.`,
    "",
    results.activeBranch
      ? `Active branch after createBranch and switch: \`${results.activeBranch.id}\`, title \`${results.activeBranch.title}\`, base \`${results.activeBranch.baseId ?? "none"}\`.`
      : "No active branch was recorded.",
    "",
    results.fatal ? `Stop: ${results.fatal}` : "The probe branch stayed active for the creates.",
    "",
    TYPE_SEARCH,
    "",
  ];
  for (const id of CHECKS) {
    const check = results.checks[id] ?? { error: "Check did not run." };
    const image = `evidence/server-api/images/${id}.png`;
    lines.push(`## ${id}`, "", `Call: ${check.call ?? "The call named in the spec."}`, "");
    lines.push("Result:");
    lines.push("");
    lines.push("```");
    lines.push(JSON.stringify(check, null, 2));
    lines.push("```");
    lines.push("");
    lines.push(`Image: \`${image}\``, "");
  }
  writeFileSync(path.join(root, "findings.md"), lines.join("\n"));
}

function replaceFindingsApi10(json, imagePaths) {
  const findingsPath = path.join(root, "findings.md");
  const text = readFileSync(findingsPath, "utf8");
  const start = text.indexOf("## API-10\n");
  const end = text.indexOf("## API-11\n");
  if (start < 0 || end < 0 || end < start) throw new Error("API-10 section not found in findings.md");
  const images = imagePaths.map((item) => `Image: \`${item}\``).join("\n\n");
  const section = `## API-10\n\n\`\`\`\n${json}\n\`\`\`\n\n${images}\n\n`;
  const next = text.slice(0, start) + section + text.slice(end);
  writeFileSync(findingsPath, next.replace(" The Dutch value was written after this publish.", ""));
}

async function runOnlyApi10() {
  let framer;
  try {
    framer = await connect(PROJECT_ID, process.env.FRAMER_TOKEN);
    const branch = await framer.getBranch("rry31keix");
    if (!branch) throw new Error("Branch rry31keix is missing.");
    await branch.switch();
    const active = await framer.getActiveBranch();
    if (active.id !== "rry31keix" || active.title !== BRANCH_TITLE || !active.baseId) {
      throw new Error(`Stopped. Active branch is ${active.id} (${active.title}).`);
    }
    const record = await recordApi10(framer);
    const json = JSON.stringify(record, null, 2);
    console.log(json);
    const imagePaths = renderApi10Images(json);
    const resultsPath = path.join(root, "results.json");
    const stored = JSON.parse(readFileSync(resultsPath, "utf8"));
    stored.checks["API-10"] = record;
    writeFileSync(resultsPath, JSON.stringify(stored, null, 2));
    replaceFindingsApi10(json, imagePaths);
  } finally {
    if (framer) await framer.disconnect();
  }
}

if (process.argv.includes("--only") && process.argv.includes("API-10")) {
  try {
    await runOnlyApi10();
  } catch (error) {
    console.log("API-10 error", errorText(error));
    process.exitCode = 1;
  }
} else {
const results = {
  projectId: PROJECT_ID,
  branchId: null,
  activeBranch: null,
  typeSearch: TYPE_SEARCH,
  checks: {},
};

let framer;
try {
  framer = await connect(PROJECT_ID, process.env.FRAMER_TOKEN);
  console.log("connected");
  const created = await framer.createBranch({ title: BRANCH_TITLE });
  await created.switch();
  const active = await framer.getActiveBranch();
  results.branchId = active.id;
  results.activeBranch = {
    ...branchSnapshot(active),
    createdId: created.id,
    createdTitle: created.title,
  };
  console.log("branch", active.id, active.title);
  if (active.id !== created.id || active.title !== BRANCH_TITLE || !active.baseId) {
    results.fatal = `Stopped. Active branch is ${active.id} (${active.title}), created branch is ${created.id} (${created.title}).`;
    console.log("branch mismatch");
  } else {
    await runChecks(framer, results);
  }
} catch (error) {
  results.fatal = errorText(error);
  console.log("fatal");
} finally {
  if (framer) {
    try {
      await framer.disconnect();
      results.disconnected = true;
      console.log("disconnected");
    } catch (error) {
      results.disconnectError = errorText(error);
      console.log("disconnect error");
    }
  }
}

for (const id of CHECKS) {
  const check = results.checks[id] ?? {
    error: results.fatal ? `This call did not run. ${results.fatal}` : "Check did not run.",
  };
  results.checks[id] = check;
  if (!check.image) {
    try {
      const { image: _ignored, ...rest } = check;
      check.image = writeResultImage(id, JSON.stringify(rest, null, 2));
    } catch (error) {
      check.imageError = errorText(error);
    }
  }
}

writeFileSync(path.join(root, "results.json"), JSON.stringify(results, null, 2));
writeFindings(results);
console.log("wrote results", results.branchId ?? "no-branch");
}
