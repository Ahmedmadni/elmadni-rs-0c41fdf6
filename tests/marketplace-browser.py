"""Public marketplace browser test, all listings synthetic; no real backend requests."""
import json
from urllib.parse import parse_qs, quote, urlsplit
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:4173"
MOCK_PORT = 54321
TITLE_A = "عرض سكني مستقل"
TITLE_B = "وحدة تجريبية ثانية"
rows = [
    {
        "id": "00000000-0000-4000-8000-000000000001",
        "code": "TEST-A", "title": TITLE_A, "type": "فيلا",
        "status": "للبيع", "location": "القاهرة",
        "price": "1,000 ج.م", "area": "100 م²", "rooms": 3,
        "images": [], "published": True, "featured": False,
    },
    {
        "id": "00000000-0000-4000-8000-000000000002",
        "code": "TEST-B", "title": TITLE_B, "type": "شقة",
        "status": "للإيجار", "location": "المنيا",
        "price": "2,000 ج.م", "area": "90 م²", "rooms": 2,
        "images": [], "published": True, "featured": False,
    },
]
cors = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "*",
}
mode = "success"
listing_queries = []
listing_modes = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        service_workers="block",
    )
    context.add_init_script("sessionStorage.setItem('madni:intro-seen', '1');")

    def intercept(route):
        req = route.request
        parsed = urlsplit(req.url)
        if parsed.hostname == "127.0.0.1" and parsed.port == 4173:
            route.continue_()
            return
        if parsed.hostname == "127.0.0.1" and parsed.port == MOCK_PORT:
            if req.method == "OPTIONS":
                route.fulfill(status=204, headers=cors)
            elif req.method == "GET" and parsed.path == "/rest/v1/properties":
                listing_queries.append(parse_qs(parsed.query))
                listing_modes.append(mode)
                if mode == "fail":
                    route.fulfill(
                        status=503, headers=cors, content_type="application/json",
                        body=json.dumps({"message": "Isolated synthetic outage"}),
                    )
                else:
                    route.fulfill(
                        status=200, headers=cors, content_type="application/json",
                        body=json.dumps(rows if mode == "success" else []),
                    )
            elif req.method == "GET":
                route.fulfill(status=200, headers=cors, content_type="application/json", body="[]")
            else:
                route.fulfill(status=405, headers=cors, body="No writes allowed")
            return
        # No browser traffic to a production database, external site or asset.
        route.abort()

    context.route("**/*", intercept)
    page = context.new_page()
    page.goto(BASE + "/properties", wait_until="domcontentloaded")
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_be_visible(timeout=30000)
    expect(page.get_by_role("heading", name=TITLE_B, exact=True)).to_be_visible()
    q = page.get_by_role("textbox", name="البحث في العقارات بالمنطقة أو النوع")
    q.fill("فيلا")
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_be_visible()
    expect(page.get_by_role("heading", name=TITLE_B, exact=True)).to_have_count(0)
    q.fill("  فيلا القاهرة  ")
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_be_visible()
    page.get_by_role("button", name="للإيجار", exact=True).click()
    expect(page.get_by_text("لا توجد نتائج مطابقة.", exact=True)).to_be_visible()
    q.fill("")
    expect(page.get_by_role("heading", name=TITLE_B, exact=True)).to_be_visible()

    # Existing SearchAction advertises /properties?q=...; it now works directly.
    page.goto(BASE + "/properties?q=" + quote("فيلا"), wait_until="domcontentloaded")
    expect(q).to_have_value("فيلا", timeout=30000)
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_be_visible()
    expect(page.get_by_role("heading", name=TITLE_B, exact=True)).to_have_count(0)

    mode = "fail"
    page.close()
    page = context.new_page()
    page.goto(BASE + "/properties", wait_until="domcontentloaded")
    try:
        expect(page.get_by_text("تعذّر تحميل العقارات. حاول مرة أخرى.", exact=True)).to_be_visible(timeout=45000)
    except AssertionError:
        print("Synthetic listing request modes:", listing_modes)
        print("Visible isolated page:", page.locator("body").inner_text()[:1400])
        raise
    expect(page.get_by_text("لا توجد نتائج مطابقة.", exact=True)).to_have_count(0)
    expect(page.get_by_text("لا توجد عقارات منشورة حاليًا.", exact=True)).to_have_count(0)
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_have_count(0)
    mode = "success"
    page.get_by_role("button", name="إعادة المحاولة", exact=True).click()
    expect(page.get_by_role("heading", name=TITLE_A, exact=True)).to_be_visible(timeout=15000)
    expect(page.get_by_role("heading", name=TITLE_B, exact=True)).to_be_visible()

    mode = "empty"
    page.close()
    page = context.new_page()
    page.goto(BASE + "/properties", wait_until="domcontentloaded")
    expect(page.get_by_text("لا توجد عقارات منشورة حاليًا.", exact=True)).to_be_visible(timeout=15000)
    expect(page.get_by_text("تعذّر تحميل العقارات. حاول مرة أخرى.", exact=True)).to_have_count(0)
    assert listing_queries, "The browser did not request the synthetic listing endpoint"
    assert all(q.get("review_status") == ["eq.approved"] and q.get("published") == ["eq.true"] for q in listing_queries)
    context.close()
    browser.close()
    print("PASS: marketplace type/location search, status intersection, query deep link, 503 vs empty, retry; synthetic approved/published listings only.")
