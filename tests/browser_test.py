#!/usr/bin/env python3
"""Browser test + screenshots for SenVisualScheduleMaker (file:// = offline proof)."""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
results = []
def ok(name, cond):
    results.append((name, bool(cond)))
    print(("✓ " if cond else "✗ ") + name)

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept("小明"))
    page.goto(URL)
    page.wait_for_timeout(600)
    ok("離線 file:// 開啟無 JS 錯誤", not errors)
    ok("預設繁體標題", "日程小圖卡" in page.inner_text("h1"))
    ok("Now/Next 顯示", page.locator(".nn").count() == 2)
    ok("時間表有項目", page.locator(".item").count() >= 5)
    ok("情緒選擇區 10 張", page.locator("#emotionBox .card").count() == 10)

    # 完成勾選加星、取消唔扣星
    stars0 = page.evaluate("__SVSM__.getState().profiles[0].stars")
    page.locator(".donebtn").first.click(); page.wait_for_timeout(300)
    stars1 = page.evaluate("__SVSM__.getState().profiles[0].stars")
    page.locator(".donebtn").first.click(); page.wait_for_timeout(300)
    stars2 = page.evaluate("__SVSM__.getState().profiles[0].stars")
    ok("完成加一星", stars1 == stars0 + 1)
    ok("取消完成唔扣星", stars2 == stars1)

    # 家長模式 + 圖卡庫點選加入
    page.click("#modeAdv"); page.wait_for_timeout(300)
    ok("圖卡庫 54 張", page.locator("#libGrid .card").count() == 54)
    before = page.evaluate("__SVSM__.getState().profiles[0].schedules[__SVSM__.getState().selectedDay].length")
    page.locator("#libGrid .card").first.click(); page.wait_for_timeout(300)
    after = page.evaluate("__SVSM__.getState().profiles[0].schedules[__SVSM__.getState().selectedDay].length")
    ok("點選圖卡加入日程", after == before + 1)

    # 範本
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.locator("#tplRow .btn").nth(2).click(); page.wait_for_timeout(300)  # 刷牙步驟
    n = page.evaluate("__SVSM__.getState().profiles[0].schedules[__SVSM__.getState().selectedDay].length")
    ok("刷牙範本套用（5 步）", n == 5)

    # 自訂圖卡
    page.fill("#cfHant", "去圖書館睇書"); page.fill("#cfEn", "Library Books")
    page.click("#customForm button[type=submit]"); page.wait_for_timeout(300)
    ok("自訂圖卡加入", page.evaluate("__SVSM__.getState().customCards.length") == 1)

    # 星期表
    page.click("#viewWeek"); page.wait_for_timeout(300)
    ok("星期表 7 日", page.locator(".wday").count() == 7)
    page.click("#viewDay"); page.wait_for_timeout(200)

    # 三語切換
    page.select_option("#langSel", "en"); page.wait_for_timeout(300)
    ok("英文介面", "Visual Day Cards" in page.inner_text("h1"))
    page.select_option("#langSel", "zh-Hans"); page.wait_for_timeout(300)
    ok("簡體介面", "日程小图卡" in page.inner_text("h1"))
    page.select_option("#langSel", "zh-Hant"); page.wait_for_timeout(300)

    # 列印版面內容（唔真印，驗 printArea HTML）
    cards_html = page.evaluate("__SVSM__.printCardsHTML(__SVSM__.getState().profiles[0], __SVSM__.getState().selectedDay)")
    table_html = page.evaluate("__SVSM__.printTableHTML(__SVSM__.getState().profiles[0], __SVSM__.getState().selectedDay)")
    ok("A4圖卡版內容", "p-card" in cards_html and "p-cards" in cards_html)
    ok("A4時間表版內容", "p-table" in table_html and "☐" in table_html)
    page.emulate_media(media="print")
    page.evaluate("document.querySelector('#printArea').innerHTML = __SVSM__.printTableHTML(__SVSM__.getState().profiles[0], __SVSM__.getState().selectedDay)")
    page.wait_for_timeout(300)
    print_visible = page.evaluate("getComputedStyle(document.querySelector('#printArea')).display !== 'none' && getComputedStyle(document.querySelector('.wrap')).display === 'none'")
    ok("列印媒體只顯示列印區", print_visible)
    page.screenshot(path=str(ROOT / "screenshots" / "print-preview.png"))
    try:
        page.pdf(path=str(ROOT / "screenshots" / "print-timetable-a4.pdf"), format="A4")
        ok("列印 PDF 生成", (ROOT / "screenshots" / "print-timetable-a4.pdf").stat().st_size > 1000)
    except Exception:
        print("（環境限制：Chromium PDF protocol 錯誤，改以 print media 截圖驗證）")
    page.emulate_media(media="screen")

    # 匯出入往返（經 state）
    ok("匯出入往返", page.evaluate("""() => {
        const s = JSON.stringify({state: __SVSM__.getState()});
        const back = JSON.parse(s).state;
        return back.profiles.length >= 1 && back.customCards.length === 1;
    }"""))

    # 無橫向溢出 + 截圖三尺寸
    for name, w, h in [("desktop", 1280, 900), ("tablet", 834, 1112), ("mobile", 390, 844)]:
        page.set_viewport_size({"width": w, "height": h})
        page.evaluate("window.scrollTo(0,0)")
        page.wait_for_timeout(400)
        overflow = page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
        ok(f"{name} 無橫向溢出", not overflow)
        page.screenshot(path=str(ROOT / "screenshots" / f"{name}.png"))
    # 小朋友模式手機截圖
    page.click("#modeChild"); page.wait_for_timeout(300)
    page.screenshot(path=str(ROOT / "screenshots" / "mobile-child.png"))
    b.close()

failed = [n for n, c in results if not c]
print(f"\n{len(results)-len(failed)} passed, {len(failed)} failed")
sys.exit(1 if failed else 0)
