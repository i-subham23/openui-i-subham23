---
"@openuidev/react-ui": patch
---

Put the required `title` argument before optional `alt` in `ImageText` to comply with OpenUI Lang §3.1. Update existing programs from `ImageText(src, alt, title, ...)` to `ImageText(src, title, alt, ...)`.
