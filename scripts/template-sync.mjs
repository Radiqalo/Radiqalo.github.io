#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_ROOT = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_SITE_URL = 'https://m3e-blog.example.com';
const DEFAULT_REF = 'main';
const SYNC_META_FILE = '.template-sync.json';

/** Instance-owned exact paths that template sync never overwrites or removes. */
const INSTANCE_EXACT_PATHS = new Set([
  'site.config.json',
  SYNC_META_FILE,
  'README.md',
  'public/CNAME',
]);

/** Instance-owned directory prefixes that template sync never overwrites or removes. */
const INSTANCE_DIR_PREFIXES = [
  'src/user/',
  'src/content/blog/',
  'public/user/',
  '.github/workflows/',
];

function isInstanceOwned(relPath) {
  const normalized = relPath.replaceAll('\\', '/').replace(/^\.\//, '');
  if (INSTANCE_EXACT_PATHS.has(normalized)) return true;
  return INSTANCE_DIR_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

function isRemoteSource(source) {
  return /^(https?:\/\/|ssh:\/\/|git@|git:\/\/)/i.test(source);
}

function toPosixPath(value) {
  return value.split(path.sep).join('/');
}

function ensureSafeRelPath(relPath) {
  if (!relPath || path.isAbsolute(relPath)) {
    throw new Error(`Unsafe relative path: ${relPath}`);
  }
  const parts = relPath.split('/');
  if (parts.includes('..')) {
    throw new Error(`Unsafe parent traversal in path: ${relPath}`);
  }
}

function parseArgs(argv) {
  const positional = [];
  const flags = new Map();

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--') continue;
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const eqIndex = token.indexOf('=');
    if (eqIndex !== -1) {
      flags.set(token.slice(2, eqIndex), token.slice(eqIndex + 1));
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (
      key === 'no-demo-posts' ||
      key === 'with-gh-pages' ||
      key === 'dry-run' ||
      key === 'install' ||
      key === 'help'
    ) {
      flags.set(key, true);
      continue;
    }
    if (next === undefined || next.startsWith('--')) {
      throw new Error(`Option --${key} requires a value`);
    }
    flags.set(key, next);
    i += 1;
  }

  return { positional, flags };
}

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function extractTemplateSnapshot(source, ref, resolveBaseDir) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'm3e-template-sync-'));
  const extractDir = path.join(tmpRoot, 'tree');
  fs.mkdirSync(extractDir, { recursive: true });

  try {
    if (isRemoteSource(source)) {
      execFileSync(
        'git',
        ['clone', '--depth', '1', '--branch', ref, source, extractDir],
        { stdio: 'pipe', encoding: 'utf8' }
      );
      const commit = git(['rev-parse', 'HEAD'], extractDir).trim();
      const rawFiles = execFileSync('git', ['ls-files', '-z'], {
        cwd: extractDir,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      });
      const files = rawFiles.split('\0').filter(Boolean);
      return {
        tmpRoot,
        extractDir,
        commit,
        files,
        dirty: false,
        storedSource: source,
      };
    }

    const sourceDir = path.resolve(resolveBaseDir, source);
    if (!fs.existsSync(sourceDir)) {
      throw new Error(`Template source directory does not exist: ${sourceDir}`);
    }

    const dirtyStatus = git(['status', '--porcelain'], sourceDir).trim();
    const commit = git(['rev-parse', '--verify', `${ref}^{commit}`], sourceDir).trim();
    const rawFiles = execFileSync(
      'git',
      ['ls-tree', '-r', '-z', '--name-only', commit],
      {
        cwd: sourceDir,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      }
    );
    const files = rawFiles.split('\0').filter(Boolean);

    const tarFile = path.join(tmpRoot, 'snapshot.tar');
    execFileSync(
      'git',
      ['archive', '--format=tar', `--output=${tarFile}`, commit],
      { cwd: sourceDir, stdio: 'pipe' }
    );
    execFileSync('tar', ['-xf', tarFile, '-C', extractDir], { stdio: 'pipe' });

    return {
      tmpRoot,
      extractDir,
      commit,
      files,
      dirty: dirtyStatus.length > 0,
      sourceDir,
    };
  } catch (error) {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    throw error;
  }
}

function copyFilePreservingMode(srcPath, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const stat = fs.statSync(srcPath);
  fs.copyFileSync(srcPath, destPath);
  fs.chmodSync(destPath, stat.mode & 0o777);
}

function filesDiffer(srcPath, destPath) {
  const srcStat = fs.statSync(srcPath);
  const dstStat = fs.statSync(destPath);
  if ((srcStat.mode & 0o111) !== (dstStat.mode & 0o111)) {
    return true;
  }
  const srcBuf = fs.readFileSync(srcPath);
  const dstBuf = fs.readFileSync(destPath);
  return Buffer.compare(srcBuf, dstBuf) !== 0;
}

function pruneEmptyParents(startDir, rootDir) {
  let current = startDir;
  while (current !== rootDir && current.startsWith(rootDir + path.sep)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    const entries = fs.readdirSync(current);
    if (entries.length > 0) break;
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
}

function buildInstanceReadme(siteUrl) {
  return `# Blog Instance (${siteUrl})

此博客实例基于 **M3E.Journal** 模板构建，采用「**模板托管区** + **实例专属区**」分离机制。

## 目录所有权约定

日常写作与个性化配置请**只修改以下实例专属路径**：

| 路径 | 用途 | 模板同步是否覆盖 |
| --- | --- | --- |
| \`site.config.json\` | 站点域名（\`site\`）与可选子路径（\`base\`） | 否 |
| \`src/user/site.ts\` | 站点标题、作者、导航、主题、首页布局、\`about\` 模块与 Giscus 等覆盖配置 | 否 |
| \`src/user/friends.ts\` | 友情链接分组、列表与交换名片配置 | 否 |
| \`src/user/about.mdx\` | 可选：自由编写 \`/about\` 关于页 Markdown / MDX 正文（支持内置 MDX 组件） | 否 |
| \`src/content/blog/\` | 博客文章（\`.md\` / \`.mdx\`）与文章配图 | 否 |
| \`public/user/\` | 自定义头像、Favicon、OG 封面或 CNAME 等静态文件 | 否 |

模板引擎、页面组件、样式与构建配置由上游模板托管，请不要直接在此实例中修改模板文件。

## 日常命令

\`\`\`bash
pnpm install                # 安装依赖
pnpm dev                    # 本地开发预览
pnpm check                  # 类型与 Astro 校验
pnpm build                  # 构建静态站点与 Pagefind 搜索索引
pnpm preview                # 预览构建产物
\`\`\`

## 从模板更新实例

\`\`\`bash
pnpm template:status            # 查看当前模板版本与上游最新提交
pnpm template:sync --dry-run    # 预览将被同步的文件变更（不写入磁盘）
pnpm template:sync              # 同步模板更新（不覆盖你的文章与 src/user 配置）
\`\`\`
`;
}

function buildGhPagesWorkflow() {
  return `name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 12
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      - name: Check types
        run: pnpm check
      - name: Build site
        run: pnpm build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;
}

function readSyncMeta(cwd) {
  const metaPath = path.join(cwd, SYNC_META_FILE);
  if (!fs.existsSync(metaPath)) {
    throw new Error(
      `Missing ${SYNC_META_FILE} in ${cwd}. Run this command inside an initialized blog instance.`
    );
  }
  return JSON.parse(fs.readFileSync(metaPath, 'utf8'));
}

function writeJsonFile(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function cmdInit(positional, flags) {
  const targetArg = positional[0];
  if (!targetArg) {
    throw new Error(
      'Usage: template:init <targetDir> [--site <url>] [--source <path-or-url>] [--ref <ref>] [--no-demo-posts] [--with-gh-pages]'
    );
  }

  const cwd = process.cwd();
  const targetDir = path.resolve(cwd, targetArg);
  if (targetDir === TEMPLATE_ROOT) {
    throw new Error('Target directory cannot be the template repository itself.');
  }

  if (fs.existsSync(targetDir)) {
    const entries = fs.readdirSync(targetDir);
    if (entries.length > 0) {
      throw new Error(`Target directory is not empty: ${targetDir}`);
    }
  } else {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const siteUrl = String(flags.get('site') || DEFAULT_SITE_URL).trim();
  const ref = String(flags.get('ref') || DEFAULT_REF).trim();
  const rawSource = flags.get('source') ? String(flags.get('source')).trim() : TEMPLATE_ROOT;
  const noDemoPosts = Boolean(flags.get('no-demo-posts'));
  const withGhPages = Boolean(flags.get('with-gh-pages'));

  const snapshot = extractTemplateSnapshot(rawSource, ref, cwd);
  try {
    if (snapshot.dirty) {
      console.warn(
        `[warn] Template source has uncommitted changes; exporting committed snapshot at ${snapshot.commit.slice(0, 7)}.`
      );
    }

    const templateFiles = snapshot.files.filter((f) => !isInstanceOwned(f)).sort();
    const starterFiles = snapshot.files.filter((f) => {
      if (f.startsWith('src/user/')) return true;
      if (!noDemoPosts && f.startsWith('src/content/blog/')) return true;
      return false;
    });

    for (const relPath of [...templateFiles, ...starterFiles]) {
      ensureSafeRelPath(relPath);
      copyFilePreservingMode(
        path.join(snapshot.extractDir, relPath),
        path.join(targetDir, relPath)
      );
    }

    if (noDemoPosts) {
      fs.mkdirSync(path.join(targetDir, 'src/content/blog'), { recursive: true });
    }
    fs.mkdirSync(path.join(targetDir, 'public/user'), { recursive: true });

    writeJsonFile(path.join(targetDir, 'site.config.json'), { site: siteUrl });
    fs.writeFileSync(
      path.join(targetDir, 'README.md'),
      buildInstanceReadme(siteUrl),
      'utf8'
    );

    if (withGhPages) {
      const workflowPath = path.join(targetDir, '.github/workflows/deploy.yml');
      fs.mkdirSync(path.dirname(workflowPath), { recursive: true });
      fs.writeFileSync(workflowPath, buildGhPagesWorkflow(), 'utf8');
    }

    const storedSource = isRemoteSource(rawSource)
      ? rawSource
      : toPosixPath(path.relative(targetDir, snapshot.sourceDir));

    writeJsonFile(path.join(targetDir, SYNC_META_FILE), {
      source: storedSource,
      ref,
      syncedCommit: snapshot.commit,
      syncedAt: new Date().toISOString(),
      managedFiles: templateFiles,
    });

    console.log(`Initialized blog instance at ${targetDir}`);
    console.log(`- Template source: ${storedSource} (${ref} @ ${snapshot.commit.slice(0, 7)})`);
    console.log(`- Site URL: ${siteUrl}`);
    console.log(`- Template-managed files: ${templateFiles.length}`);
    console.log(`- Starter instance files: ${starterFiles.length}`);
    if (withGhPages) {
      console.log(`- Added GitHub Pages workflow: .github/workflows/deploy.yml`);
    }
  } finally {
    fs.rmSync(snapshot.tmpRoot, { recursive: true, force: true });
  }
}

function cmdSync(flags) {
  const cwd = process.cwd();
  const meta = readSyncMeta(cwd);
  const source = flags.get('source') ? String(flags.get('source')).trim() : meta.source;
  const ref = flags.get('ref') ? String(flags.get('ref')).trim() : meta.ref || DEFAULT_REF;
  const dryRun = Boolean(flags.get('dry-run'));
  const install = Boolean(flags.get('install'));

  const snapshot = extractTemplateSnapshot(source, ref, cwd);
  try {
    if (snapshot.dirty) {
      console.warn(
        `[warn] Template source has uncommitted changes; syncing committed snapshot at ${snapshot.commit.slice(0, 7)}.`
      );
    }

    const nextManagedFiles = snapshot.files.filter((f) => !isInstanceOwned(f)).sort();
    const nextSet = new Set(nextManagedFiles);
    const prevManagedFiles = Array.isArray(meta.managedFiles) ? meta.managedFiles : [];

    const added = [];
    const updated = [];
    const unchanged = [];
    const removed = [];

    for (const relPath of nextManagedFiles) {
      ensureSafeRelPath(relPath);
      const srcPath = path.join(snapshot.extractDir, relPath);
      const destPath = path.join(cwd, relPath);
      if (!fs.existsSync(destPath)) {
        added.push(relPath);
      } else if (filesDiffer(srcPath, destPath)) {
        updated.push(relPath);
      } else {
        unchanged.push(relPath);
      }
    }

    for (const relPath of prevManagedFiles) {
      if (nextSet.has(relPath) || isInstanceOwned(relPath)) continue;
      ensureSafeRelPath(relPath);
      const destPath = path.join(cwd, relPath);
      if (fs.existsSync(destPath)) {
        removed.push(relPath);
      }
    }

    if (!dryRun) {
      for (const relPath of [...added, ...updated]) {
        copyFilePreservingMode(
          path.join(snapshot.extractDir, relPath),
          path.join(cwd, relPath)
        );
      }
      for (const relPath of removed) {
        const destPath = path.join(cwd, relPath);
        fs.rmSync(destPath, { force: true });
        pruneEmptyParents(path.dirname(destPath), cwd);
      }

      writeJsonFile(path.join(cwd, SYNC_META_FILE), {
        source,
        ref,
        syncedCommit: snapshot.commit,
        syncedAt: new Date().toISOString(),
        managedFiles: nextManagedFiles,
      });
    }

    const modeLabel = dryRun ? '[dry-run] ' : '';
    console.log(
      `${modeLabel}Template sync (${source} @ ${snapshot.commit.slice(0, 7)}):`
    );
    console.log(
      `  added: ${added.length}, updated: ${updated.length}, removed: ${removed.length}, unchanged: ${unchanged.length}`
    );

    for (const f of added) console.log(`  + ${f}`);
    for (const f of updated) console.log(`  ~ ${f}`);
    for (const f of removed) console.log(`  - ${f}`);

    const depsChanged = [...added, ...updated, ...removed].some(
      (f) => f === 'package.json' || f === 'pnpm-lock.yaml'
    );
    if (depsChanged) {
      if (!dryRun && install) {
        console.log('Dependencies changed; running pnpm install --frozen-lockfile...');
        execFileSync('pnpm', ['install', '--frozen-lockfile'], {
          cwd,
          stdio: 'inherit',
        });
      } else {
        console.log(
          'Dependencies changed (package.json / pnpm-lock.yaml). Run `pnpm install --frozen-lockfile`.'
        );
      }
    }
  } finally {
    fs.rmSync(snapshot.tmpRoot, { recursive: true, force: true });
  }
}

function cmdStatus() {
  const cwd = process.cwd();
  const meta = readSyncMeta(cwd);
  const managedCount = Array.isArray(meta.managedFiles) ? meta.managedFiles.length : 0;

  console.log(`Template sync status (${cwd}):`);
  console.log(`- Source:        ${meta.source}`);
  console.log(`- Ref:           ${meta.ref || DEFAULT_REF}`);
  console.log(`- Synced commit: ${meta.syncedCommit}`);
  console.log(`- Synced at:     ${meta.syncedAt}`);
  console.log(`- Managed files: ${managedCount}`);

  if (!isRemoteSource(meta.source)) {
    const sourceDir = path.resolve(cwd, meta.source);
    if (!fs.existsSync(sourceDir)) {
      console.log(`- Upstream:      missing local directory (${sourceDir})`);
      return;
    }
    const ref = meta.ref || DEFAULT_REF;
    const latestCommit = git(['rev-parse', '--verify', `${ref}^{commit}`], sourceDir).trim();
    const dirtyStatus = git(['status', '--porcelain'], sourceDir).trim();
    if (latestCommit === meta.syncedCommit) {
      console.log(`- Upstream:      up to date (${latestCommit.slice(0, 7)})`);
    } else {
      const behindCount = git(
        ['rev-list', '--count', `${meta.syncedCommit}..${latestCommit}`],
        sourceDir
      ).trim();
      console.log(
        `- Upstream:      ${behindCount} commit(s) ahead (${meta.syncedCommit.slice(0, 7)} -> ${latestCommit.slice(0, 7)})`
      );
    }
    if (dirtyStatus.length > 0) {
      console.log(`- Note:          template repo has uncommitted changes (commit them before syncing)`);
    }
  }
}

function printHelp() {
  console.log(`Usage:
  node scripts/template-sync.mjs init <targetDir> [--site <url>] [--source <path-or-url>] [--ref <ref>] [--no-demo-posts] [--with-gh-pages]
  node scripts/template-sync.mjs sync [--source <path-or-url>] [--ref <ref>] [--dry-run] [--install]
  node scripts/template-sync.mjs status`);
}

function main() {
  const [, , command, ...rest] = process.argv;
  if (!command || command === '--help' || command === '-h') {
    printHelp();
    return;
  }

  const { positional, flags } = parseArgs(rest);
  if (flags.get('help')) {
    printHelp();
    return;
  }

  if (command === 'init') {
    cmdInit(positional, flags);
  } else if (command === 'sync') {
    cmdSync(flags);
  } else if (command === 'status') {
    cmdStatus();
  } else {
    throw new Error(`Unknown command: ${command}`);
  }
}

try {
  main();
} catch (error) {
  console.error(`[template-sync] ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
