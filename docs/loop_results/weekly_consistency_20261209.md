# 發刊頻率用詞統一為「每週一發刊」（B6，blue-morpho 部分）

> 2026-12-09 · PLUTUS（排程、無人看守）· Howard 2026-12-09 決定
> 完整報告在 stock-radar repo 同名分支：`stock-radar/docs/loop_results/weekly_consistency_20261209.md`

| 項目 | 內容 |
|---|---|
| 分支 | `loop-20261209/weekly-consistency` |
| worktree | `Stock Rador Email-wt-weekly-consistency-bm` |
| 基底 | `integrate-20261208`（`fceb031`） |
| commit | `24f7b8c` 頻率用詞；本報告是分支最新一個 commit |

## 改了什麼

只換文字，沒有動版面結構；已封存的 `data/weekly/*.html` 沒有回改。

| 檔案 | 原本 | 現在 |
|---|---|---|
| `index.html`（meta 描述） | 每週更新 | 每週一發刊 |
| `index.html`（首頁主視覺、訂閱區，各一處） | 每週一 寄信／WEEKLY · MON / WED / FRI | 每週一 發刊／WEEKLY · EVERY MONDAY |
| `index.html`（訂閱區標題、訂閱成功訊息） | 每週到你信箱／每週引擎週報 | 每週一到你信箱／每週一發刊的引擎週報 |
| `stock.html`（訂閱卡） | 每週一、四 寄信／WEEKLY · MON / WED / FRI | 每週一 發刊／WEEKLY · EVERY MONDAY |
| `stock.html`（技術數據註記） | 技術數據每週五收盤後更新 | 技術數據隨每週一發刊更新 |
| `stock.html`（價格旁的日期） | <日期> 收盤 | <日期> 發刊時報價（這個價格是產報當下的快取價，不一定是當日收盤） |
| `weekly.html`（meta 描述） | 每週美股精選週報 | 每週一發刊的美股精選週報 |

## 測試

檢查寫在 stock-radar 的 `tests/test_weekly_consistency.py::test_public_pages_say_monday_only`（三頁不得再出現舊說法），通過。

## 未完成

1. 設計檢查掛鉤回報既有的文字對比度不足（`index.html` 16 項、`stock.html` 11 項、`weekly.html` 6 項）。沒有修，也沒有加忽略規則；這些是原本的顏色設定，修它們要改全站顏色變數，超出這次只改用詞的範圍。
2. 「LINE 即時推播」按鈕文字沒有改，它講的是另一個管道，是否改名請 Howard 決定。
3. 沒有看實際畫面（沙盒不能用 headless Chrome）。
4. push、合併、部署由 Howard 處理。合併順序：stock-radar 的 B5、B6 先，這個分支後。

## 退回方式

```
git -C "/Users/howardchen.design/Howard Imagine/Stock Rador Email-wt-weekly-consistency-bm" revert 24f7b8c
```

用 revert，不要用 reset。
