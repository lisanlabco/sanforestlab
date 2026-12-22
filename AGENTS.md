# sanforestlab 共同維護規則

Claude 和 ChatGPT 都會改這個網站。動手前先讀這份；作品集另外看 `portfolio/AGENTS.md`。

## 流程
- `main` 就是正式網站，也是唯一的正式版本。開工前先讀最新的 `main`。
- 同一頁一次只由一方修改。開工前先告訴 Li san 要改哪些檔案。
- 大改從最新的 `main` 開分支，Li san 看過同意後才合併。
- 不要用預覽資料夾或舊分支整包覆蓋正式頁。
- 預覽頁一律加 `<meta name="robots" content="noindex,nofollow">`。
- 完成後回報 commit、改了哪些檔案、測了什麼、還有什麼沒做。

## 分工（2026-12-22）
- Claude：首頁、Shop、Portfolio、Contact、`assets/scale.css`、載入速度。
- ChatGPT：About 改版預覽，先不改 `about/index.html`。
- 作品集新設計：開工前另外確認。

## 設計
- 全站比例和文案口吻以 Services 頁為準。共用比例在 `assets/scale.css`，要放在頁面其他樣式之後。
- 首頁例外：維持原本位置（logo 和標題在左上、Explore 卡片在右下），不套用 `assets/scale.css`。
- 玻璃背景、玻璃 logo、導覽列維持原樣。
- logo 的 T 和 L 是刻意連在一起的，不是錯字。
- About 改版要先給 Li san 看過才能上線。
- 手機和電腦版都要檢查。
