const fs = require("node:fs");
const path = require("node:path");

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "android",
  ".expo",
  ".screenshot-results",
]);

const DEFAULT_ROOT_FILES = ["AGENTS.md", "GLOSSARY.md", "PRODUCT.md", "README.md"];
const DEFAULT_DIRS = ["docs", "design", ".agents/skills"];

function walkMarkdownFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      out.push(...walkMarkdownFiles(fullPath));
    } else if (entry.name.endsWith(".md")) {
      out.push(fullPath);
    }
  }
  return out;
}

function slugifyHeading(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

function collectAnchors(markdown) {
  const counts = new Map();
  const anchors = new Set();
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const base = slugifyHeading(match[1]);
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    anchors.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return anchors;
}

function extractRelativeLinks(markdown) {
  const links = [];
  let inFence = false;
  const lines = markdown.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const stripped = line.replace(/`[^`]*`/g, "");
    const re = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match;
    while ((match = re.exec(stripped)) !== null) {
      const target = match[1];
      if (/^(https?:|mailto:|tel:|data:|#?$)/i.test(target)) continue;
      links.push({ line: index + 1, target });
    }
  }
  return links;
}

function checkMarkdownLinks(rootDir = process.cwd(), files) {
  const resolvedRoot = path.resolve(rootDir);
  const targets =
    files ??
    [
      ...DEFAULT_ROOT_FILES.map((file) => path.join(resolvedRoot, file)),
      ...DEFAULT_DIRS.flatMap((dir) => walkMarkdownFiles(path.join(resolvedRoot, dir))),
    ].filter((file) => fs.existsSync(file));

  const anchorCache = new Map();
  const errors = [];

  for (const file of targets) {
    const relFile = path.relative(resolvedRoot, file).replace(/\\/g, "/");
    const content = fs.readFileSync(file, "utf8");
    for (const { line, target } of extractRelativeLinks(content)) {
      const hashIndex = target.indexOf("#");
      const filePart = hashIndex === -1 ? target : target.slice(0, hashIndex);
      const hashPart = hashIndex === -1 ? "" : target.slice(hashIndex + 1);

      let decodedFile = filePart;
      try {
        decodedFile = decodeURIComponent(filePart);
      } catch {
        // Keep raw filePart if percent-encoding is malformed.
      }
      const resolvedTarget = decodedFile
        ? path.resolve(path.dirname(file), decodedFile)
        : path.resolve(file);

      if (!fs.existsSync(resolvedTarget)) {
        errors.push(`${relFile}:${line} missing target: ${target}`);
        continue;
      }

      if (hashPart && resolvedTarget.endsWith(".md") && fs.statSync(resolvedTarget).isFile()) {
        if (!anchorCache.has(resolvedTarget)) {
          anchorCache.set(resolvedTarget, collectAnchors(fs.readFileSync(resolvedTarget, "utf8")));
        }
        let decodedHash = hashPart;
        try {
          decodedHash = decodeURIComponent(hashPart);
        } catch {
          // Keep raw hashPart if percent-encoding is malformed.
        }
        if (!anchorCache.get(resolvedTarget).has(decodedHash.toLowerCase())) {
          const relTarget = path.relative(resolvedRoot, resolvedTarget).replace(/\\/g, "/");
          errors.push(`${relFile}:${line} missing anchor #${hashPart} in ${relTarget}`);
        }
      }
    }
  }

  return { checkedFiles: targets.length, errors };
}

if (require.main === module) {
  const { checkedFiles, errors } = checkMarkdownLinks(process.cwd());
  if (errors.length > 0) {
    console.error(`Markdown link check failed (${errors.length} issue(s) across ${checkedFiles} files):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`Markdown link check passed (${checkedFiles} files).`);
  }
}

module.exports = {
  checkMarkdownLinks,
  collectAnchors,
  extractRelativeLinks,
  slugifyHeading,
};
