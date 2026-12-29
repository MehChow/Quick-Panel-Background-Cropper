---
name: reframe
description: "Surface precise domain and cross-disciplinary engineering terms for a vague problem or UX/motion description, then rewrite the request with them."
disable-model-invocation: true
---

Translate the user's plain-language problem or UX feel into precise engineering vocabulary, grounded in the current files and codebase.

1. If the description could mean more than one problem, name the 2–3 candidate problems, the term for each, and the observable sign that distinguishes them; pick the most likely one and say why.
2. List **8–12 ranked terms** (highest architectural or interaction leverage first). For each:
   - The term and a one-sentence plain definition.
   - Which part of the user's description it names.
   - What it lets you ask an agent or implement directly in this stack (Expo, Reanimated, Gesture Handler, `@expo/ui`, Zustand).
3. Name **2–3 neighboring domains** (e.g., game feel, CAD/vector snapping, compositor state machines, photography/color pipelines) that solved the same shape of problem, noting what transfers and where the analogy breaks.
4. Call out what the user didn't mention but should care about (edge cases, interruption, reduced motion, performance).
5. Rewrite the user's prompt concisely using the chosen terms. No padding.
