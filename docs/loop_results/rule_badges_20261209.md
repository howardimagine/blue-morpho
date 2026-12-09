# 規則驗證徽章（B11）· 2026-12-09 · blue-morpho 部分

完整報告在 stock-radar 同名分支：`stock-radar/docs/loop_results/rule_badges_20261209.md`。

- 分支：`loop-20261209/rule-badges`，基底 `integrate-20261208`。
- commit：`c158b2d` 資料副本與徽章腳本、`de80fb0` 四個對外頁掛「✗ 未驗證」徽章、`c6515fd` Portal 列出全部規則狀態。
- 改的檔：`rule_validation.json`、`rule-badges.js`（新增）；`index.html`、`weekly.html`、`stock.html`、`stocks.html`、`portal/index.html`（各加一個區塊與一行 script）。
- 檢查：`node --check rule-badges.js` 通過；假 DOM 跑過一次，輸出符合預期。沒有 `border-left`，沒有績效數字或勝率字樣。
- 未完成：設計檢查沒有跑（沙盒讀不到 `~/.impeccable/bin/`）；沒有在瀏覽器實看；`cake.html` 與週報 iframe 內文沒有動。
- `rule_validation.json` 是 `stock-radar/config/rule_validation.json` 的副本，沒有自動同步，改一邊要改另一邊。
- 退回：`git revert c6515fd de80fb0 c158b2d`（`c158b2d` 最後退）。
