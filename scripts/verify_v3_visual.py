import os
import sys
from playwright.sync_api import sync_playwright

ART = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\opiks\.gemini\antigravity\brain\a5c08755-23c1-43c7-b153-950e9b59a354"
URL = "http://127.0.0.1:3005/"


def snap(page, filename):
    out = os.path.join(ART, filename)
    page.screenshot(path=out, full_page=False, animations="disabled", timeout=60000)
    print(f"PASS {filename}")


def main():
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
        )
        context = browser.new_context(viewport={"width": 1440, "height": 810})
        page = context.new_page()
        page.add_init_script("window.sessionStorage.setItem('garudaseat_session_token', 'verify-v3-runner');")

        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        print("[1/6] Stage 1: OVERVIEW (Enclosed 360 GOR + Arched Roof + PBR + 576 Seats)...")
        page.goto(URL, wait_until="domcontentloaded", timeout=25000)
        page.wait_for_selector('[data-testid="stand-btn-EAST"]', timeout=20000)
        page.wait_for_timeout(3200)
        snap(page, "proof_v3_01_overview.png")

        print("[2/6] Stage 2: STAND (POV Masuk Lapangan - Tribun Timur BLOK T-1 & T-2)...")
        page.locator('[data-testid="stand-btn-EAST"]').click()
        page.wait_for_selector('[data-testid="block-btn-T-1"]', timeout=10000)
        page.wait_for_timeout(2400)
        snap(page, "proof_v3_02_stand_timur.png")

        print("[3/6] Stage 3: SELECT SEAT (Blok T-1 -> Baris 2, Kursi 7 Smooth Chair + Silver Hinge)...")
        page.locator('[data-testid="block-btn-T-1"]').click()
        page.wait_for_selector('[data-testid="btn-toggle-seat-grid"]', timeout=10000)
        page.wait_for_timeout(2200)
        page.locator('[data-testid="btn-toggle-seat-grid"]').click()
        page.wait_for_selector('[data-testid="seat-grid-picker"]', timeout=10000)
        target_btn = page.locator('[data-testid="seat-btn-r2-s7"]')
        if target_btn.is_enabled():
            target_btn.click()
        else:
            page.locator('[data-testid^="seat-btn-r2-"]:not([disabled])').first.click()
        page.wait_for_selector('[data-testid="seat-action-card"]', timeout=10000)
        page.wait_for_timeout(2000)
        snap(page, "proof_v3_03_select_seat.png")

        print("[4/6] Stage 4A: True Seat POV Straight Forward (Atap + Jumbotron + Lapangan + Kursi Sendiri)...")
        page.locator('[data-testid="btn-enter-pov"]').click()
        page.wait_for_selector('[data-testid="pov-active-badge"]', timeout=10000)
        page.wait_for_selector('[data-testid="pov-action-bar"]', timeout=10000)
        page.wait_for_timeout(2600)
        snap(page, "proof_v3_04_seat_pov_straight.png")

        print("[5/6] Stage 4B: True Seat POV Looking Down/Sideways at Own Unfolded Chair & Neighbors...")
        page.mouse.move(720, 300)
        page.mouse.down()
        for step in range(1, 13):
            page.mouse.move(720 + step * 7, 300 + step * 11)
            page.wait_for_timeout(40)
        page.mouse.up()
        page.wait_for_timeout(1000)
        snap(page, "proof_v3_05_seat_pov_look_down.png")

        print("[6/6] Stage 1 Night Mode (Match Floodlights Atmosphere)...")
        page.locator('[data-testid="btn-exit-pov"]').click()
        page.wait_for_selector('[data-testid="toggle-day-night"]', timeout=10000)
        page.locator('button[aria-label="Mode Malam"]').click()
        page.locator('button:has-text("Tribun")').first.click()
        page.wait_for_timeout(2600)
        snap(page, "proof_v3_06_night_mode.png")

        browser.close()

    print(f"Console errors: {len(console_errors)}")
    for err in console_errors:
        print("  CONSOLE ERR:", err)
    print(f"Page errors: {len(page_errors)}")
    for err in page_errors:
        print("  PAGE ERR:", err)
    if page_errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
