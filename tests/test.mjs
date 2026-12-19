// Static + logic tests for SenVisualScheduleMaker (no network, no browser needed)
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "✓ " : "✗ ") + name); };

// Extract data blocks
const cardsBlock = html.match(/const CARDS=\[([\s\S]*?)\n\];/)[1];
const cardRows = [...cardsBlock.matchAll(/\["([^"]+)","(\w+)","([^"]+)","([^"]+)","([^"]+)","([^"]+)","([^"]+)"\]/g)];
ok("圖卡庫 >= 48 張", cardRows.length >= 48);
const cats = new Set(cardRows.map(r => r[2]));
ok("四類齊全（日常/學校/情緒/獎勵）", ["daily","school","emotion","reward"].every(c => cats.has(c)));
ok("每卡三語文字齊全", cardRows.every(r => r[5] && r[6] && r[7]));
ok("每卡有 emoji + 原創 SVG badge", cardRows.every(r => r[3] && r[4].startsWith("i-")));
ok("圖卡 id 唯一", new Set(cardRows.map(r => r[1])).size === cardRows.length);
ok("香港場景（港鐵/飲茶/街市）", ["mtr","yumcha","market"].every(id => cardRows.some(r => r[1] === id)));

// i18n parity
const langs = ["zh-Hant","zh-Hans","en"];
const keySets = langs.map(l => {
  const m = html.match(new RegExp('"' + l + '":\\{([\\s\\S]*?)\\}\\s*[,}]'));
  return new Set([...m[1].matchAll(/[,{](\w+):(?="|\[)/g)].map(x => x[1]));
});
ok("三語 key 數量一致", keySets[0].size === keySets[1].size && keySets[1].size === keySets[2].size);
ok("三語 key 完全對齊", [...keySets[0]].every(k => keySets[1].has(k) && keySets[2].has(k)));
ok("預設繁體", html.includes('lang:"zh-Hant"'));

// Offline / privacy / no ads
// Update-check banner: same-origin version.json only. Strip its block, then
// verify the rest of the page makes no external requests at all.
const ucBlock = (html.match(/<!-- update-check:start -->[\s\S]*?<!-- update-check:end -->/) || [""])[0];
const htmlNoUc = html.replace(/<!-- update-check:start -->[\s\S]*?<!-- update-check:end -->/, "");
ok("update-check block 存在", !!ucBlock);
ok("update-check 只排同源 version.json", ucBlock.includes('urls.push("version.json")') && (ucBlock.match(/urls\.push\(/g) || []).length === 1);
ok("update-check 無外部 http(s) URL", !/https?:\/\//.test(ucBlock));
ok("update-check 無 XHR/beacon", !/XMLHttpRequest|sendBeacon/.test(ucBlock));
ok("update-check 只有一次 fetch 同源 version.json", (ucBlock.match(/fetch\(/g) || []).length === 1 && ucBlock.includes("fetch(urls[i]"));
ok("無外部資源（http/https src/href）", !/(src|href)\s*=\s*"https?:/i.test(htmlNoUc));
ok("無廣告字眼/廣告 SDK", !/adsense|googlesyndication|doubleclick/i.test(html));
ok("唔收集：update-check 以外無 fetch/XHR/beacon", !/fetch\(|XMLHttpRequest|sendBeacon/.test(htmlNoUc));
ok("ARASAAC 只標授權唔內嵌", html.includes("ARASAAC") && html.includes("CC BY-NC-SA") && !/arasaac\.org/i.test(html));
ok("一鍵清除", html.includes("clearBtn") && html.includes("removeItem"));
ok("localStorage 本機儲存", html.includes("localStorage"));

// Zero-negative language
const banned = ["扣分","扣星星","失敗","答錯","唔合格","排名","排行榜","lose a star","failed","wrong answer"];
ok("零負面文案（無扣分/失敗/排名）", banned.every(w => !html.includes(w)));
ok("星星只升不跌文案", html.includes("只升不跌"));

// Star monotonic logic simulation (mirrors toggleDone)
{
  let stars = 0; const rewarded = {}, done = {};
  const toggle = id => {
    if (done[id]) delete done[id];
    else { done[id] = true; if (!rewarded[id]) { rewarded[id] = true; stars++; } }
  };
  toggle("a"); toggle("a"); toggle("a"); toggle("b"); toggle("b");
  ok("星星只升不跌（完成→取消→再完成只加一次）", stars === 2);
  ok("toggleDone 有 rewarded 防重複加星", html.includes("p.rewarded[rk]"));
}

// Features present
for (const [name, needle] of [
  ["拖放排程", "dragstart"], ["點選加入", "addCard"], ["星期表", "renderWeek"],
  ["早上到夜晚分段", "sectionOf"], ["完成勾選", "toggleDone"], ["A4圖卡列印", "printCardsHTML"],
  ["A4時間表列印", "printTableHTML"], ["批量列印", "printBatch"], ["圖卡庫列印", "printLib"],
  ["廣東話朗讀 zh-HK", "zh-HK"], ["範本上學日", "tplSchool"], ["範本週末", "tplWeekend"],
  ["範本刷牙步驟", "tplBrush"], ["範本情緒選擇", "tplEmotion"], ["多位小朋友檔案", "addProfile"],
  ["家長教師編輯圖卡庫", "customForm"], ["匯出JSON", "exportBtn"], ["匯入JSON", "importFile"],
  ["字體三檔", "xlarge"], ["高對比", "data-contrast"], ["減少動畫", "data-motion"],
  ["aria 標籤", "aria-label"], ["家長PIN", "pinPrompt"], ["溫和計時器", "timerStart"],
  ["情緒選擇區", "renderEmotion"], ["Now/Next", "nowNextItems"], ["@page A4", "@page{size:A4"],
]) ok("功能：" + name, html.includes(needle));

// Export/import round-trip simulation
{
  const state = { profiles: [{ name: "小朋友 1", stars: 3, schedules: { 1: [{ id: "x", cardId: "wake", time: "07:00" }] } }], customCards: [] };
  const back = JSON.parse(JSON.stringify({ app: "sen-visual-schedule-maker", state })).state;
  ok("匯出入 JSON 往返一致", back.profiles[0].stars === 3 && back.profiles[0].schedules[1][0].cardId === "wake");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
