# 日程小圖卡 Visual Day Cards — SEN視覺時間表生成器 v1.0.0

> 睇圖就知下一步。原創圖卡、拖放排日程、完成只加星、A4 列印貼牆、廣東話朗讀。
> 單一 `index.html`，離線可用，資料只存裝置，唔收集兒童資料，唔賣廣告。

## 名稱候選（待 Kenny 揀，工作名已用推薦）

| 候選 | 中文名 | 英文名 | 理由 |
|---|---|---|---|
| ⭐ 推薦 | 日程小圖卡 | Visual Day Cards | 一聽就明、溫暖、唔標籤小朋友 |
| 2 | 睇圖做事小幫手 | Picture Steps Helper | 廣東話口語、親切 |
| 3 | 星星時間表 | Star Schedule | 突出星星只升不跌 |

圖示：原創「日曆＋太陽＋星星＋剔號」（`icons/icon.svg`，多尺寸 PNG 已生成）。
採用前請查商標／域名／社交帳號。倉庫名：`sen-visual-schedule-maker`。

## 功能

- **原創圖卡庫 54 張**：日常 18／學校 16／情緒 10／獎勵 10，emoji＋原創 SVG 圖示，
  唔用受版權保護圖片；每卡繁／簡／英三語文字，含香港場景（港鐵、飲茶、街市）。
  如日後使用 ARASAAC 圖示，須按 CC BY-NC-SA 標示出處、非商業使用；本版冇內嵌 ARASAAC 圖。
- **小朋友模式（一般）**：大圖少字、「而家做緊／下一步」、撳大掣完成、情緒選擇區撳卡表達感受。
- **家長／教師模式（進階）**：拖放或點選排日程（早上→下午→傍晚→夜晚）、星期表、
  編輯圖卡庫（自訂圖卡）、批量列印、匯出／匯入 JSON、家長 PIN 鎖編輯、溫和計時器。
- **零負面**：完成加星，星星只升不跌；取消完成唔扣星；無失敗畫面、無排名、無限時壓力。
- **範本**：上學日／週末／刷牙步驟／情緒選擇／先做後玩。
- **列印**：A4 圖卡版（剪出貼牆）＋A4 時間表版＋成個圖卡庫＋批量（全部小朋友）。
- **朗讀**：廣東話（zh-HK）讀出而家／下一步同每張卡；簡體、英文跟介面語言。
- **多位小朋友檔案**：花名＋動物頭像，唔使真名。
- **三語介面**：繁體（預設，香港用字）／簡體／英文，即時切換、記住選擇。
- **無障礙**：版面寬鬆低刺激、字體三檔、高對比、減少動畫、aria 標籤、鍵盤可用。
- **私隱**：只存 localStorage，唔上傳、唔收集兒童資料、一鍵清除。兒童／SEN 敏感工具，永不賣廣告。
  教育支援工具，唔取代專業治療或評估。

## 使用

直接用瀏覽器開 `index.html` 就得，唔使安裝、唔使網絡。平板／手機／電腦都用到。

## 測試

```bash
node tests/test.mjs          # 47 項靜態＋邏輯測試
python3 tests/browser_test.py # 21 項瀏覽器實測＋三尺寸截圖（需 playwright）
```

---

# 日程小图卡 Visual Day Cards — SEN视觉时间表生成器 v1.0.0（简体）

看图就知下一步。原创图卡 54 张（日常／学校／情绪／奖励）、拖放排日程、星期表、
完成只加星（星星只升不跌）、A4 列印贴墙、广东话朗读、多位小朋友档案、
家长／教师编辑图卡库、批量列印、汇出／汇入 JSON。
单一 `index.html`，离线可用；资料只存装置，不收集儿童资料，不卖广告。
介面繁体（预设）／简体／英文即时切换；字体三档、高对比、减少动画、aria 支援。
直接用浏览器打开 `index.html` 即可，无需安装、无需网络。
如日后使用 ARASAAC 图示，须按 CC BY-NC-SA 标示出处、非商业使用；本版没有内嵌。

---

# Visual Day Cards — SEN Visual Schedule Maker v1.0.0 (English)

See the picture, know what's next. 54 original cards (Daily / School / Feelings / Rewards)
with emoji + original SVG icons and trilingual labels, including Hong Kong scenes
(MTR, yum cha, market). Drag-and-drop or tap to build a day (morning to night) and a week view.
Child mode: big pictures, few words, Now/Next, tap to finish. Parent/Teacher mode: edit the
card library, batch printing, JSON export/import, optional parent PIN, gentle timer.
Zero-negative design: finishing adds a star; stars never go down; no failure screens, rankings
or time pressure. Templates: School Day / Weekend / Brushing Steps / Feelings Choices / First-Then.
Print A4 card sheets to cut out and stick on the wall, or an A4 timetable. Cantonese (zh-HK)
read-aloud. Multiple child profiles with nicknames only.
Single `index.html`, works offline; data stays in localStorage, no child data is collected,
and there are no ads — ever, for this child/SEN-sensitive tool.
Interface in Traditional Chinese (default) / Simplified Chinese / English, with three font
sizes, high contrast, reduced motion and ARIA labels. Just open `index.html` in a browser.
If ARASAAC pictograms are used in future, CC BY-NC-SA attribution and non-commercial terms
apply; this version embeds no ARASAAC images. Education support tool, not a substitute for
professional therapy or assessment.

## 授權

MIT License 開源，冇廣告版、免費、任何人都可以用。見 [LICENSE](LICENSE)。
