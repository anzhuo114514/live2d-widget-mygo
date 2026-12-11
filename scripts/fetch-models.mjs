#!/usr/bin/env node
/**
 * 从 Bestdori 拉取 BanG Dream 的 Live2D 模型，生成可直接加载的 index.json。
 *
 * 用法：
 *   node scripts/fetch-models.mjs 036_live_event_307_ssr 037_live_event_313_ur
 *   node scripts/fetch-models.mjs            # 不带参数时用下面的 DEFAULT_TARGETS
 *
 * 每个资产会落到 public/model/{角色}/{资产名}/，同时补一张 180x180 的 Q 版缩略图到
 * public/assets/{资产名}.png。加完记得把资产名写进 src/modelList.js 对应角色的数组里。
 */

import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const MODEL_DIR = path.join(ROOT, "public", "model");
const ASSETS_DIR = path.join(ROOT, "public", "assets");
const SERVER = process.env.BD_SERVER || "jp";

/** 角色编号 -> 目录名 */
const CHARS = { "036": "tomori", "037": "anon", "038": "rana", "039": "soyo", "040": "taki" };

const DEFAULT_TARGETS = ["036_live_event_307_ssr"];

/** 缩略图的 group 编号不固定，挨个试 */
const GROUP_SCAN = 160;

async function getBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function grabThumb(asset) {
  for (const server of [SERVER, "en"]) {
    for (let g = 1; g <= GROUP_SCAN; g++) {
      const url = `https://bestdori.com/assets/${server}/thumb/costume/group${g}_rip/${asset}.png`;
      try {
        const res = await fetch(url);
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || !ct.includes("image/png")) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 1000) continue;
        await fs.writeFile(path.join(ASSETS_DIR, `${asset}.png`), buf);
        return `${server}/group${g}`;
      } catch {
        /* 继续试下一个 */
      }
    }
  }
  return null;
}

async function referenceIndex(charDir) {
  const dirs = await fs.readdir(path.join(MODEL_DIR, charDir));
  for (const d of dirs) {
    const p = path.join(MODEL_DIR, charDir, d, "index.json");
    try {
      return JSON.parse(await fs.readFile(p, "utf8"));
    } catch {
      /* 换下一个 */
    }
  }
  throw new Error(`找不到 ${charDir} 的参考 index.json`);
}

async function fetchOne(asset) {
  const id = asset.split("_")[0];
  const char = CHARS[id];
  if (!char) throw new Error(`未知角色编号 ${id}（${asset}）`);

  const base = `https://bestdori.com/assets/${SERVER}`;
  const build = await getJSON(`${base}/live2d/chara/${asset}_rip/buildData.asset`);
  const b = build.Base;

  if (!b.model || !b.model.fileName) throw new Error(`${asset} 没有 model 数据，可能尚未实装`);

  const dir = path.join(MODEL_DIR, char, asset);
  await fs.mkdir(dir, { recursive: true });

  const mocName = b.model.fileName.replace(/\.bytes$/, "");
  await fs.writeFile(path.join(dir, mocName), await getBuffer(`${base}/${b.model.bundleName}_rip/${mocName}`));

  let physics = null;
  if (b.physics && b.physics.fileName) {
    physics = b.physics.fileName;
    await fs.writeFile(path.join(dir, physics), await getBuffer(`${base}/${b.physics.bundleName}_rip/${physics}`));
  }

  const textures = [];
  for (const tex of b.textures) {
    const name = tex.fileName;
    if (tex.bundleName.includes(`${id}_general`)) {
      textures.push(`../${id}_general/${name}`);
      continue;
    }
    await fs.writeFile(path.join(dir, name), await getBuffer(`${base}/${tex.bundleName}_rip/${name}`));
    textures.push(name);
  }

  // 动作和表情全部复用同角色的 _general 目录
  const ref = await referenceIndex(char);
  const index = {
    model: mocName,
    ...(physics ? { physics } : {}),
    textures,
    motions: ref.motions,
    expressions: ref.expressions,
  };
  await fs.writeFile(path.join(dir, "index.json"), JSON.stringify(index));

  const thumb = await grabThumb(asset);
  return { asset, char, mocName, textures: textures.length, thumb };
}

const targets = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_TARGETS;
let failed = 0;

for (const asset of targets) {
  try {
    const r = await fetchOne(asset);
    console.log(
      `ok   ${r.char}/${r.asset}  ${r.mocName}  textures=${r.textures}  thumb=${r.thumb || "无（去 Bestdori 也没找到，面板会回落到角色默认图）"}`
    );
  } catch (e) {
    failed++;
    console.log(`fail ${asset}  ${e.message}`);
  }
}

console.log(`\n完成 ${targets.length - failed}/${targets.length}`);
if (failed === 0) {
  console.log("下一步：把资产名加进 src/modelList.js 对应角色的数组，然后 npm run build");
}
