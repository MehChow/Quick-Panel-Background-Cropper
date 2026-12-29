/** @jest-environment node */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const {
  checkMarkdownLinks,
  slugifyHeading,
} = require("../scripts/check-markdown-links.cjs") as {
  checkMarkdownLinks: (
    rootDir?: string,
    files?: string[],
  ) => { checkedFiles: number; errors: string[] };
  slugifyHeading: (text: string) => string;
};

describe("check-markdown-links", () => {
  it("matches GitHub heading slugs including em-dashes", () => {
    expect(slugifyHeading("Phase 6 — Layout and motion")).toBe(
      "phase-6--layout-and-motion",
    );
    expect(slugifyHeading("Choose checks for the change")).toBe(
      "choose-checks-for-the-change",
    );
  });

  it("reports broken file links and missing heading anchors while accepting valid links", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "qpbc-md-links-"));
    try {
      const targetPath = path.join(tmpDir, "guide.md");
      const indexPath = path.join(tmpDir, "AGENTS.md");
      fs.writeFileSync(
        targetPath,
        "# Guide\n\n## Phase 6 — Layout and motion\n\nBody.\n",
        "utf8",
      );
      fs.writeFileSync(
        indexPath,
        [
          "[valid](guide.md#phase-6--layout-and-motion)",
          "[external](https://example.com/missing)",
          "`[ignored-in-code](missing.md)`",
          "[missing-file](does-not-exist.md)",
          "[missing-anchor](guide.md#no-such-heading)",
        ].join("\n"),
        "utf8",
      );

      const { checkedFiles, errors } = checkMarkdownLinks(tmpDir, [indexPath, targetPath]);
      expect(checkedFiles).toBe(2);
      expect(errors).toEqual([
        "AGENTS.md:4 missing target: does-not-exist.md",
        "AGENTS.md:5 missing anchor #no-such-heading in guide.md",
      ]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("passes on repository Markdown documentation", () => {
    const { checkedFiles, errors } = checkMarkdownLinks(path.resolve(__dirname, ".."));
    expect(checkedFiles).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});
