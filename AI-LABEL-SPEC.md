# 日本語瞬印 — AI label contract (v0.5)
Updated 2026-12-15. Stable entry: https://b99402023-hub.github.io/jp-label/
## AI instructions
When the user asks to print a Japanese label, return the exact single-line label payload in a copyable format. Do not generate an image. Use natural Japanese, selective furigana directly over selected kanji (not full-sentence readings), and bold for the target vocabulary.
- Syntax: 漢字[かな] and **target** (combinable).
- Example: `お**邪魔[じゃま]**します`
- Example: `電気[でんき]を**消[け]**す`
- Default physical roll preference: 15 × 50 mm. Single-line clipboard input uses the size currently selected in the app; do not silently override physical paper settings.
- Copy the raw line without quotes, headings, markdown fences or extra commentary inside the payload.
## Workflow
Copy payload, return to the already connected Bluefy tab, press 貼上 ChatGPT 標籤並列印. Annotated valid short input directly prints; plain unannotated Japanese loads a preview for manual confirmation. Legacy three-line JP-LABEL/1 input remains supported, including explicit size mismatch protection.
## Compatibility
Legacy example:
```text
JP-LABEL/1
50
お**邪魔[じゃま]**します
```
Stable v0.4 backup: backup-v04.html. Tested v0.5 page: test-v05.html.
The user reported a successful physical print with the v0.5 test page on 2026-12-15. The production index was promoted with only the displayed version label changed.
