# Portfolio brand page guidelines

For all new and existing brand portfolio / works pages:
- Do not add a visible row or container instructing users to tap products to view details (including “點選商品查看細節”). Remove its spacing as well. Keep the product gallery itself and descriptive image alt text.
- Preserve the original brand assets, glass visual treatment, product recognition, balanced whitespace and mobile-first touch targets. Do not redraw assets or redesign existing layouts without explicit approval.
- Default to static brand artwork and product galleries; do not add image enlargement, clickable product hotspots, or detail modals unless explicitly requested.
- Preserve high-resolution original glass-background artwork (at least 1920×1080 when available); avoid low-resolution background exports and retain the original composition.
- Check both mobile and desktop layouts before deployment.
- These portfolio rules do not change Shop; separately preserve its hanger browsing, front/back views and magnifier.

- If a future detail view is explicitly requested, use separate original-resolution assets, preserve aspect ratio and never fabricate detail with generative AI.

- On desktop, give small merchandise (keyrings, tags, stickers, charms and ID cards) sufficient visible display size, keep balanced visual spacing, and inspect transparent edges against the glass background; preserve genuine soft shadows and original artwork. Do not use click-to-zoom as a substitute for readable overview art.

- Brand case covers in portfolio/index.html are animated (approved 2026-12-20): add data-mc="<case>" on the case's .project-visual and an entry in COVERS inside <script id="mc-script">. Rest state is the original logo on glass; product cutouts from the case's own folder slide in from the right on a white field; the logo keeps its original colours with no backing, moves to one shared top-left spot (left edges aligned, centres on one line) and products sit centred below it. Use 4 existing cutouts per case; measure each logo's visible bounds (ignore guide lines) for cfg.bb. prefers-reduced-motion stays static. New brand cases follow the same pattern.

- Animated covers load small copies of their four product images from the case's own cover/ folder (longest side 600px, WebP), never the full-size detail images, so covers start quickly on phones. Product images are preloaded when the card is about 600px from view.

- 每件作品上架後都要再加一張實際情境或實際擺設圖，要吸睛、看起來像真的在使用，不要像棚拍樣品（Li san，2026-12-25）。
