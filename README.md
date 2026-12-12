# STAY Cue

給 STAY 的非官方離線應援提詞機。無音樂、無追蹤、無外部字型或前端依賴。

## 使用

用 iPhone Safari 開啟網站，分享 → 加入主畫面。從主畫面開啟並等到「已可離線」，出發前用飛航模式重開測試。首次完整下載包含約 8 MB 的應援圖。

閱讀歌詞時可點選任一行，應援部分會放大，並可用上一行／下一行手動跟上現場。每首的原始應援圖可直接閱讀、放大，完整圖片庫保留全部 37 張圖。

已有校對秒數時可切到時間軸，每首歌獨立手動開始、暫停、校正 ±1／5 秒。支援貼上及編輯歌詞、編輯提示、調整歌單、JSON 備份、打包單檔離線 HTML。

## 目前資料狀態

- 33 首歌依使用者提供的 Spotify 歌單排序。歌長屬發行版本參考，未驗證現場編曲。
- 37 張使用者提供的應援參考圖，對應歌單中 18 首歌曲，保留圖上署名。部分為不同編曲的參考圖。
- Hellevator、Levanter 已匯入共 120 行的逐行文字與應援標記；依使用者提供的中文空耳／英文圖稿轉寫，並非韓文原文。
- 另外 16 首有原圖可讀；歌單中其餘 15 首尚未提供歌詞或圖稿，可從「編輯歌詞」貼上自己的資料。
- **正式逐行時間點尚未校對，因此預設不填入應援秒數。**「試用操作範例」使用明確標示的範例內容。

缺少來源的 15 首為：Hall of Fame、Double Knot、CREED、SLASH、In My Head、BLIND SPOT、BLEEP、RUN IT、Stray Kids、Phoenix、TOPLINE、Star Lost、Boxer、0801、Christmas Love。

## 資料來源與署名

- [使用者的 RUN IT Spotify 歌單](https://open.spotify.com/playlist/7JNKySZYBoMGxg63udTWHQ)
- [使用者提供的第一份應援資料](https://drive.google.com/drive/folders/17yKGPusG0Vbl7Um1XOZPGDtxSAgs143V)
- [使用者提供的第二份應援資料](https://drive.google.com/drive/folders/1xPtxFp-FaNXDuHLkT2JM5Av83V72XIUX)
- [我是橙子🍊 / hyunstarie_ 的整理貼文](https://www.instagram.com/p/DfxBqeXkmfo/)
- 部分圖卡署名 ChenZlyrics。應援圖片僅縮放、壓縮以供離線載入，內容及原作者署名保留。圖片、歌曲名稱與歌詞權利歸各原權利人；本專案不對第三方內容授予授權。

本工具與 Stray Kids、JYP、Spotify 無隸屬關係。

## 本機執行

```sh
python -m http.server 3000 --bind 0.0.0.0
```

以 HTTP(S) 開啟才能使用 Service Worker。單檔 HTML 可從「使用說明」下載，含當前編輯和嵌入應援圖；iPhone 建議使用加入主畫面的方式。

## 備份格式

```json
{
  "version": 1,
  "tracks": [{
    "id": "unique-song-id",
    "title": "歌曲名稱",
    "duration": 180,
    "cues": [{"start": 10, "end": 14, "text": "提示內容", "kind": "chant"}]
  }]
}
```

時間單位為秒。`kind` 可用 `chant`（放大應援）或 `line`（一般提示）。支援同時重疊的應援，會一起顯示。裝置編輯只存本機，建議定期匯出；Safari 與主畫面 App 可能有各自的儲存空間。

## 更新離線資產

新增檔案時更新 `shell-assets.json`，並修改 `sw.js` 的快取版本。所有資產成功快取才顯示「已可離線」；新版本等待舊視窗關閉，不會強制重載演唱會中的計時。
