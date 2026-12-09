# B7 訂閱失敗誤顯示成功 — 結果報告（2026-12-09）

## 結論

首頁兩個訂閱框與個股頁側欄訂閱框，現在只有在伺服器回 2xx 且回應內容為 `ok: true` 時才顯示成功，其餘一律顯示「訂閱沒有完成，請稍後再試」。mock 測試全過；設計檢查仍有 200 多筆既有的對比度問題沒修（不在本次範圍），本次新增元素的 1 處已修。

## 分支與 commit

- Repo：blue-morpho
- 分支：`loop-20261209/subscribe-error-state`（基底 `integrate-20261208`，fceb031）
- Worktree：`Stock Rador Email/blue-morpho-wt-subscribe-error-state`（沿用 blue-morpho 既有 worktree 的命名位置，例如 `blue-morpho-wt-merge-20261208`；`Stock Rador Email-wt-<名稱>` 那個位置是 stock-radar repo 用的）
- 程式 commit：`68c6f86` subscribe forms show failure unless response confirms success
- 對比度修正 commit：`738e15d` aside subscribe error box uses opaque card background for contrast
- 報告 commit：`67b47a9` 與其後一個更新（SHA 見 `git log`）
- stock-radar 沒有開分支：該 repo 沒有任何產生器或模板輸出訂閱表單（grep `handleSubscribe`、`/subscribe`、`subscribe-form`、`form-success` 皆無結果），訂閱表單全是 blue-morpho 的靜態頁。

## 找到的訂閱表單與處理程式

| 位置 | 表單 | 修改前 | 修改後 |
|---|---|---|---|
| `index.html` hero（`#hero-form`） | `handleSubscribe` | 網路錯誤、非 2xx（422 除外）都進 catch 後當成功 | 依回應判斷 |
| `index.html` 訂閱區（`#main-form`） | `handleSubscribe` | 同上 | 依回應判斷 |
| `stock.html` 側欄 | `handleSubAside` | 完全不看回應，一律顯示「✓ 已加入名單」 | 依回應判斷，新增失敗訊息框 |

其他頁（`weekly.html`、`unsubscribed.html`、`stock.html` 導覽列等）只有連到 `index.html#subscribe` 的連結，沒有表單。`cake.html` 的 fetch 是觀察清單，與訂閱無關，沒動。

## 改了哪些檔

- `subscribe-client.js`（新增）：共用的 `subscribeRequest(email, nickname)` 與失敗文案常數。成功條件：`res.ok` 且回應 JSON 的 `ok === true`。網路錯誤、非 2xx、回應不是 JSON、內容沒有 `ok: true`，都回傳失敗。
- `index.html`：載入 `subscribe-client.js`；`handleSubscribe` 改用它；兩個 `.form-error` 的文案換掉。
- `stock.html`：載入 `subscribe-client.js`；`handleSubAside` 改用它；表單下方新增一個 `.form-error`（沿用 `style.css` 既有樣式的細框與字色，底色改用不透明卡片底以確保對比，沒有左側色條）；失敗時按鈕恢復可再按。
- `tests/subscribe_client_test.js`（新增）：測試腳本。
- 沒動：`functions/subscribe.js`、`functions/api/*`、`style.css`、版面其他部分。

## 最終文案（請 Howard 審）

- 失敗（三處相同，逐字）：`訂閱沒有完成，請稍後再試`
- 成功，首頁（維持原樣）：跳出視窗「訂閱成功／歡迎，{暱稱或「朋友」}。／每週引擎週報會直接送進你的信箱。／歡迎信已寄出,請查收。」
- 成功，個股頁側欄（維持原樣）：按鈕變成 `✓ 已加入名單`
- **沒有加「請到信箱收確認信」**：看了 `functions/subscribe.js`，現行流程是填完直接加入名單並寄一封歡迎信，沒有需要點擊的確認信，所以不符合「流程確實需要時才加」的條件。

## 測試結果

`node tests/subscribe_client_test.js`：全部通過（6 種情況 × 2 頁）。用假 fetch 與假 DOM，執行的是從 `index.html`、`stock.html` 切出來的實際處理函式，沒有連任何端點、沒有送出訂閱、沒有寄信。

| 情況 | 首頁 | 個股頁側欄 |
|---|---|---|
| 成功（200，`ok: true`） | 成功視窗、清空表單 | `✓ 已加入名單`、清空表單 |
| 非 2xx（500） | 失敗訊息 | 失敗訊息，可重按 |
| 非 2xx（422 email 無效） | 失敗訊息 | 失敗訊息，可重按 |
| 網路錯誤（fetch 丟例外） | 失敗訊息 | 失敗訊息，可重按 |
| 回應失敗（200 但 `ok: false`） | 失敗訊息 | 失敗訊息，可重按 |
| 回應不是 JSON（200 回 HTML） | 失敗訊息 | 失敗訊息，可重按 |

另外檢查：舊文案「送出失敗」沒有殘留；頁面上的失敗訊息框文字逐字等於指定文案。

## 未完成／需要人工處理

1. **設計檢查有跑，但沒有全部通過**。手動呼叫檢查引擎被沙盒擋住（`~/.impeccable/bin/` 不可讀），但收工時掛鉤自動跑了一次：19 個檔共 219 筆，全部是「文字對比度不足」，全部標示「來源不明」（可能早於本次工作）。其中 17 個檔這次完全沒碰（`weekly.html`、`stocks.html`、`unsubscribed.html`、`research/*.html`）；`index.html`、`stock.html` 的既有問題先前報告已記錄過。處理方式：
   - **修了 1 處（本次新增的元素）**：個股頁側欄的失敗訊息框疊在青色淡底卡片上，深色主題下自算對比約 4.47，略低於 4.5。改成不透明卡片底色（commit `738e15d`），自算深色約 5.6、淺色約 6 以上。
   - **其餘沒修、也沒加忽略規則**：都是既有的全站配色問題，修它們等於動版面其他部分，超出「只改訂閱相關」的範圍。修完後掛鉤對 `stock.html` 仍報 11 筆先前就有的（第 219、220、226 行等導覽列文字）。
   - 所以「修到通過」這一條**沒有達成**，需要 Howard 決定是否另開任務處理全站對比度。
2. **沒有在瀏覽器實際看過畫面**（沙盒無 headless Chrome）。合併前建議在預覽環境手動試一次成功與失敗（例如斷網送出）。
3. **既有文案與實際流程不一致，這次沒改，請 Howard 決定**：
   - `index.html` 訂閱區的小字「加入後會收到確認信 · 雙重確認保護 · 免費」：後端目前沒有雙重確認。
   - `index.html` 兩個 `.form-success`「✓ 訂閱成功！請確認您的信箱。」：這兩個元素在現行程式裡從未被顯示（成功走跳出視窗），屬於沒用到的殘留。
   - 成功視窗寫「歡迎信已寄出,請查收。」：後端寄歡迎信失敗時不會回報（Brevo 失敗只寫 log 仍回 `ok: true`），所以這句不保證為真。要修得改後端，不在這次範圍。
4. **後端仍可能「回成功但其實沒存」**：`functions/subscribe.js` 在 KV 寫入失敗或 Brevo 失敗時照樣回 `ok: true`。前台現在忠實反映回應，但回應本身在這些情況不準。依指示沒動後端，列給 Howard 另案處理。
5. **`docs/` 與 `tests/` 會被 Cloudflare Pages 當靜態檔公開**（blue-morpho 整個 repo 就是網站根目錄）。內容沒有敏感資料，但若不想公開，合併前可把這兩個目錄移到別處或排除。
6. 英文頁（`leverage-en.html`、`leverage-paper-en.html`）沒有訂閱框，沒有需要翻譯的文案。
7. 未 push、未部署、未合併（由 Howard 做）。

## 退回方式

```
git revert 738e15d
git revert 68c6f86
```

（報告這個 commit 也要退的話，再 `git revert` 它的 SHA。不用 reset。）
