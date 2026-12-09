# 台股頁顯示大盤三態、SEPA 閘門改名（C12＋C13，2026-12-09）

**結論：完成，待 Howard 合併。** 完整報告（含產生器、排程、健康檢查）在 stock-radar 同名分支的 `stock-radar/docs/loop_results/market_regime_20261209.md`。這份只記 blue-morpho 的部分。

- 分支：`loop-20261209/market-regime`，基底 `integrate-20261208`（fceb031）
- worktree：`Howard Imagine/Stock Rador Email-wt-market-regime-bm`
- commit：74db799（頁面＋測試），另有本報告一個 commit

## 改了哪些檔

| 檔案 | 改動 |
|---|---|
| `radar/index.html` | 台股頁（`?m=tw`）標題列讀 `/data/market_regime.json`，顯示「大盤三態 ▲ 偏多／◆ 觀望／▼ 偏空」＋各腿持有或空手＋資料日，並加註「台股腿為固定 1 倍抱 0050、不做擇時」；讀不到、unknown、過期顯示「未知」加原因 |
| `radar/index.html` | SEPA 閘門字樣改名「SEPA 引擎閘門」（標題列、規則說明、版本說明、觀察池狀態）。只改文字，判斷不變 |
| `radar/index.html` | 規則文案的基準依市場顯示：美股 SPY、台股 0050 |
| `tests/radar_regime_text_test.js` | 新增：四種腿組合、缺檔、unknown、過期、跳脫、文案檢查 |

沒有新增 CSS、沒有左側色條。首頁、個股頁、週報都沒動。CAN SLIM 的 M（「大盤修正」）沒動。

## 測試

`node tests/radar_regime_text_test.js` → OK。inline script 語法解析通過。

## 未完成／需要人工處理

1. 設計檢查（impeccable 掛鉤）沙盒內無法手動執行；沒有用瀏覽器實看（無 headless Chrome）。合併後請看一眼 `?m=tw` 標題列，那一行變長了。
2. `data/market_regime.json` 沒有放進分支，由 stock-radar 的排程產生並自動 commit。排程第一次跑完之前，台股頁顯示「未知 — 讀不到 market_regime.json」。
3. 閘門改名是美台共用的字串，美股雷達頁也會顯示「SEPA 引擎閘門」。三態那段只在台股頁出現。
4. `/data/market_regime.json` 在 Cloudflare Access 保護範圍之外（公開）。內容只有三態、兩腿是否持有的布林值與日期，沒有部位。
5. 沒有 push、沒有部署、沒有合併。

## 退回方式

`git revert 74db799`（不用 reset）。
