# PP00 Portal 收盤更新備援

GitHub Pages 原有排程與手動執行入口照常使用。外部排程器以台灣時間平日 14:05 檢查、14:25 驗收、15:00 逾時告警。這些是檢查時間，實際發布仍取決於證交所、GitHub runner 和 Pages。

## 判斷方式

- 先查證交所開休市表。休市直接結束。若開休市表查不到當年資料，只在同日正式收盤已出現在 MI_INDEX 時才可補跑，並在紀錄保留日曆錯誤。臨時停市若未列在日曆且沒有正式收盤，可能收到「無法驗收」告警。
- 正式收盤與公開 JSON 的日期、數值、收盤狀態皆吻合時，記下首次觀察到吻合的時間。公開檔 URL 加查詢參數，避免沿用先前的快取回應。
- 當天已有可更新收盤的 Pages 執行排隊或執行時，等下一次檢查。補跑固定送至 `pages.yml` 的 `main`，用 `trade_date` 標記。補跑開始時重新檢查台灣日期、時間、最新 `main` 與正式收盤。一般排程沿用原本的抓取邏輯。
- 每個台灣日期使用一個 Cloudflare Durable Object，將檢查依序執行並持久化發送狀態。送出前先保存紀錄。逾時或 HTTP 5xx 後，下一次檢查按 run 名稱查找。GitHub 沒有提供可用來保證不重複的 dispatch 請求識別碼，查不到 run 仍可能是查詢延遲，因此同日保留待確認狀態，不自動重送。收到明確拒絕時，14:25 可再送。
- 15:00 仍無法核對時，Worker 記錄錯誤並 POST JSON 給告警接收端。內容包含交易日、預定時間、實際開始、公開檔自帶的資料時間、首次確認公開吻合的時間、公開日期／數值／狀態、正式收盤，以及 GitHub run 狀態與連結。公開檔自帶的時間是資料產生時間，首次確認時間是觀察值，兩者都不是精確的 CDN 發布時間。

## 外部排程設定

若已有能持久化、序列化、保管 Secret 並送出告警的外部排程服務，可按同一時段呼叫 `checkClose`，為各交易日提供獨立的 `state`、`save` 及相同的 Secret。此 PR 提供 Cloudflare Workers Cron 的設定，`crons` 預設為空，且關閉公開 Worker 網址。

1. 先審查並合併 PR。從 `ops/taiex-close` 目錄執行 `npx wrangler deploy --dry-run`，確認 Durable Object 綁定、程式打包、空白排程設定。正式啟用前可用測試服務或測試環境查閱 Worker 記錄。
2. 由 GitHub 建立 fine-grained 個人權杖，Repository access 只選 `desmondlyu/PP00_portal`，Repository permissions 的 **Actions** 選 **Read and write**。使用 `npx wrangler secret put GITHUB_ACTIONS_TOKEN` 注入。設定 `npx wrangler secret put ALERT_WEBHOOK_URL`，指向團隊核准、可接受 JSON POST 的告警接收端，先確認它能轉送通知。不要把權杖或 webhook URL 寫進設定檔。
3. 準備啟用時，在 Wrangler 設定的 `[triggers]` 依序填入 `5 6 * * 1-5`、`25 6 * * 1-5`、`0 7 * * 1-5`，再執行 `npx wrangler deploy`。Cloudflare 使用 UTC。啟用後從 Worker Logs 核對排程與啟動時間，從 GitHub Actions 核對 run，最後直接查公開 JSON。
4. 要停用時，把 `crons` 改回 `[]` 再部署。GitHub 原有排程繼續執行。

## 本機驗證

在 repo 根目錄執行 `node --test ops/taiex-close/check.test.mjs`。案例使用模擬的證交所、GitHub、Pages 和告警回應，涵蓋正常更新、缺少執行時補跑一次、已有執行時略過、休市、正式收盤尚未發布、盤中狀態、部署成功但公開資料仍舊、逾時後查詢執行紀錄及明確拒絕後補送。
