---
name: open-pencil
description: "Inspect, edit, export or compare .fig designs through OpenPencil."
---

- For QPBC design authority and required verification, see [AGENTS.md](../../../AGENTS.md).
- For document selection, inspection, editing, exports and undo protections, see [MCP workflow](GUIDE.md#mcp-workflow) and [tool discovery](GUIDE.md#tool-discovery).
- After saving edits to a `.fig` file (`save_document`), refresh the open tab (`close_document` with `unsaved: "error"` followed by `open_document` on the same path) before exporting or inspecting PNGs. Long-lived OpenPencil desktop tabs can serve stale cached vector paths on `INSTANCE` children even when the saved `.fig` vector data is valid.
- For JSX authoring, see [design-authoring.md](references/design-authoring.md).
- For variables, text edits, API examples and CLI details, see [GUIDE.md](GUIDE.md).
