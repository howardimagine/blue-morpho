# Blue Morpho 左側色條樣式改動（F29）— blue-morpho 這一半

> 2026-12-09 · PLUTUS（排程、無人看守）· Howard 2026-12-09 指示
> 分支 `loop-20261209/leftbar-removal`（基底 `integrate-20261208` @ `fceb031`）。stock-radar 同名分支有另一半，報告在 `stock-radar/docs/loop_results/leftbar_removal_20261209.md`。

## 結論

公開頁上 11 處左側色條全部改成「淡背景＋細框」，警示框另外加了標籤字。5 個檔、每檔只動 CSS 2 到 3 條規則，文字內容與資料沒有改。**設計檢查引擎在沙盒內跑不起來，「色條歸零、項數不增加」這次只能用原始碼統計確認，還需要在本機用引擎補跑一次。**

## 為什麼從整合分支新建

`feat/blue-morpho-leftbar-template` 這個分支在 blue-morpho 和 stock-radar 都不存在（12-06 那次只交了方案文件，沒有開分支），所以從 `integrate-20261208` 新建 `loop-20261209/leftbar-removal`。

## 「約 43 處」的實際組成

整合分支上公開頁共有 43 處 `border-left`，其中只有 11 處是左側色條。

| 檔案 | 改動前 `border-left` | 其中色條 | 其餘是什麼 |
|------|--------------------:|--------:|-----------|
| `leverage.html` | 2 | 2 | — |
| `leverage-en.html` | 2 | 2 | — |
| `radar/backtest.html` | 32 | 2 | 30 處是表格欄位之間的 1px 灰色分隔線 |
| `radar/playbook.html` | 3 | 3 | — |
| `radar/trades.html` | 2 | 2 | — |
| `radar/index.html` | 2 | 0 | 1 處是 `border-left:0`（本來就是關掉），1 處是 1px 灰色分隔線 |
| 合計 | 43 | 11 | 32 |

12-06 方案文件寫的是 radar 39 處、leverage 4 處，總數相同。週報歸檔 `data/weekly/` 在整合分支已經不追蹤，本次沒有碰。

## 改了什麼

| 類別 | 用途 | 改動前 | 改動後 |
|------|------|--------|--------|
| `.book` | 書摘引言 | 左側 3px 主色條＋灰底 | 灰底＋1px 細框＋圓角 4px |
| `.warn` | 警示框（狀態卡） | 左側 3px 橙色條＋灰底 | 淡橙底（橙 8%）＋1px 橙灰細框＋框內上方標籤字「NOTE」 |
| `.rule` | Playbook 規則框（只有 `radar/playbook.html`） | 左側 3px 主色條、無底色 | 灰底＋1px 細框 |

標籤字是用 CSS 加的（`div.warn::before`），頁面的 HTML 文字一個字都沒動。

改動的檔案：`leverage.html`、`leverage-en.html`、`radar/backtest.html`、`radar/playbook.html`、`radar/trades.html`。

## 前後數量對照

| 項目 | 改動前 | 改動後 |
|------|------:|------:|
| 公開頁左側色條（2px 以上、有顏色） | 11 | 0 |
| 公開頁 `border-left` 總數 | 43 | 32 |
| 剩下的 32 處 | — | 31 處 1px 灰色分隔線、1 處 `border-left:0` |
| 改動的檔案數 | — | 5 |
| 改動的行數 | — | 11 行（每行一條 CSS 規則） |

剩下的 31 處分隔線是表格欄位的細灰線，不是強調用的色條，沒有改。如果 Howard 認為這些也算，再另外處理。

## 驗證

| 檢查 | 結果 |
|------|------|
| 原始碼統計（`border-left` 寬度 2px 以上） | 改動前 11，改動後 0 |
| `git diff --stat` | 5 檔，11 行新增、11 行刪除，全部在 `<style>` 內 |
| 設計檢查引擎（impeccable） | **沒有跑**。引擎在 `~/.impeccable/bin/`，沙盒讀不到；依規則沒有繞過 |
| 瀏覽器實看 | **沒有**。沙盒不能用 headless Chrome |

為了不讓項數增加，新樣式刻意避開引擎會抓的幾件事：標籤字 11.5px（門檻 11px）、標籤顏色用 `--ink-2` 而不是橙色（橙字在淡橙底上只有約 4.3:1，不到 4.5:1）、字距 0.05em（和表頭一致）。這是照規則推算，不是引擎實測。

### 補記：收工時設計檢查掛鉤自動跑了一次

手動執行被沙盒擋住，但收工掛鉤在沙盒外跑了引擎，結果在本 worktree 的 `.impeccable/hook.cache.json`（未 commit）。

| 項目 | 結果 |
|------|------|
| 掃到的檔案 | 20 檔，共 192 項，全部標示「來源不明」（早於本次工作） |
| 左側色條規則（side-tab） | **0 項** |
| 本次改的 5 檔裡被掃到的 | 只有 `radar/playbook.html`，5 項（對比度 2、小字 1、標題上方小標 1、標題跳級 1），位置在第 85、86、109 行與標題結構，都不是這次改的 CSS（第 30、31、65 行） |
| 其餘 4 檔（`leverage.html`、`leverage-en.html`、`radar/backtest.html`、`radar/trades.html`） | 不在掛鉤這次掃描的清單裡，仍然沒有引擎結果 |
| 改動前的同範圍基準 | 沒有，所以「整體項數不增加」只能確認到：`playbook.html` 沒有任何一項落在改動的規則上 |

192 項都是既有問題，沒有修、沒有加忽略規則，內容和 F28 盤點的類別一致。

## 需要 Howard 知道的三件事

1. **標籤字用的是「NOTE」，不是「注意」。** 英文版 `leverage-en.html` 是從中文版自動翻譯來的，翻譯程式不處理 `<style>` 內的文字，寫中文會原樣出現在英文頁。想要中文頁顯示「注意」的話，要讓兩個語言版本各帶一段 CSS，請 Howard 決定。
2. **合併順序：先合 stock-radar，再合這邊。** `leverage.html` 每天由排程重新產生，樣式來源是 stock-radar 的 `reports/sepa_handbook.html`。如果只合這邊，下一次排程會把色條寫回來。stock-radar 同名分支已經把來源改掉。
3. **合併時 `leverage.html`、`leverage-en.html` 可能衝突**，因為 main 上每天有排程的自動 commit。衝突時以 main 的內容為準，等 stock-radar 那邊合併後重新產生即可，樣式會自動帶上。

## 沒有處理的範圍（照指示）

- 已封存的 94 份舊週報：不回補。
- 舊靜態站 `stock-radar/site/`：不動，併入 A 級殘檔評估（詳見 stock-radar 那份報告）。
- 關係圖 html：不改檔，來源說明寫在 stock-radar 那份報告。

## 分支／commit／檔案

- 分支：`loop-20261209/leftbar-removal`（blue-morpho）
- Worktree：`/Users/howardchen.design/Howard Imagine/Stock Rador Email-wt-leftbar-removal-bm`
- commit：`a4b24ba`（樣式）；本文件另一個 commit，SHA 見結果摘要
- 沒有 push、沒有部署、沒有合併 main。

## 退回方式

```
git -C "/Users/howardchen.design/Howard Imagine/Stock Rador Email-wt-leftbar-removal-bm" revert a4b24ba
```
