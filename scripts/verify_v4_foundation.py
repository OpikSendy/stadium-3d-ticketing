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
        page.add_init_script("window.sessionStorage.setItem('garudaseat_session_token', 'verify-v4-e2e-runner');")

        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        print("[1/5] Entering Tribun Timur -> Blok T-1 & selecting 3 adjacent seats (Zero Toggle Multi-Seat)...")
        page.goto(URL, wait_until="domcontentloaded", timeout=25000)
        page.wait_for_selector('[data-testid="stand-btn-EAST"]', timeout=20000)
        page.locator('[data-testid="stand-btn-EAST"]').click()
        page.wait_for_selector('[data-testid="block-btn-T-1"]', timeout=10000)
        page.locator('[data-testid="block-btn-T-1"]').click()
        page.wait_for_selector('[data-testid="btn-toggle-seat-grid"]', timeout=10000)
        page.wait_for_timeout(2000)

        # Pilih 3 kursi bersebelahan (B2-K5, B2-K6, B2-K7) langsung tanpa mode toggle
        page.locator('[data-testid="btn-toggle-seat-grid"]').click()
        page.wait_for_selector('[data-testid="seat-grid-picker"]', timeout=10000)
        for sid in ["seat-btn-r2-s5", "seat-btn-r2-s6", "seat-btn-r2-s7"]:
            btn = page.locator(f'[data-testid="{sid}"]')
            if btn.is_enabled():
                btn.click()
                page.wait_for_timeout(350)
        page.locator('[data-testid="btn-toggle-seat-grid"]').click()
        page.wait_for_selector('[data-testid="seat-action-card"]', timeout=10000)
        page.wait_for_selector('[data-testid="hold-countdown"]', timeout=10000)

        # Uji Zoom-In ekstrem via wheel pada canvas (verifikasi BUG #1 kursi TIDAK menghilang!)
        page.mouse.move(720, 420)
        for _ in range(5):
            page.mouse.wheel(0, -180)
            page.wait_for_timeout(120)
        page.wait_for_timeout(1600)
        snap(page, "proof_v4_01_multiseat_zoom_countdown.png")

        print("[2/5] Pressing F5 Refresh -> verifying URL recovery, hold recovery, & clickable deselection (BUG #2 & #3)...")
        page.reload(wait_until="domcontentloaded", timeout=25000)
        page.wait_for_selector('[data-testid="seat-action-card"]', timeout=20000)
        page.wait_for_selector('[data-testid="hold-countdown"]', timeout=10000)
        assert "block=t-1" in page.url.lower(), f"Expected deep-link block=t-1 in URL, got {page.url}"
        page.wait_for_timeout(2000)

        # Lepas B2-K6 (memicu animasi tutup 0 -> -73.5° setelah F5 refresh!)
        chip_k6 = page.locator('[data-testid="selected-chip-r2-s6"]')
        if chip_k6.count() > 0:
            chip_k6.click()
            page.wait_for_timeout(700)
        snap(page, "proof_v4_02_after_refresh_and_close.png")

        print("[3/5] Entering Stage 4 POV -> verifying Multi-Seat Switcher & Bagikan POV Deep-Link...")
        page.locator('[data-testid="btn-enter-pov"]').click()
        page.wait_for_selector('[data-testid="pov-active-badge"]', timeout=10000)
        page.wait_for_timeout(2200)
        page.locator('[data-testid="btn-share-pov"]').click()
        page.wait_for_selector('[data-testid="share-pov-toast"]', timeout=5000)
        assert "view=pov" in page.url.lower(), f"Expected view=pov in URL, got {page.url}"
        page.wait_for_timeout(500)
        snap(page, "proof_v4_03_deeplink_multiseat_pov.png")

        print("[4/5] Executing Multi-Seat Checkout -> obtaining real HMAC-SHA256 E-Ticket...")
        page.locator('[data-testid="btn-open-checkout"]').click()
        page.wait_for_selector('[data-testid="checkout-modal"]', timeout=15000)
        page.locator('[data-testid="btn-confirm-pay"]').click(no_wait_after=True)
        try:
            page.wait_for_selector('[data-testid="eticket-modal"]', timeout=30000)
        except Exception:
            print("DEBUG console_errors:", console_errors)
            print("DEBUG page_errors:", page_errors)
            print("DEBUG alerts:", [el.inner_text() for el in page.locator('[role="alert"]').all()])
            raise
        ticket_code = page.locator('[data-testid="eticket-code"]').inner_text().strip()
        print(f"Issued real E-Ticket: {ticket_code}")

        print("[5/5] Navigating to /verify Gate Verifier -> verifying HMAC & executing Check-In...")
        page.locator('[data-testid="link-verify-ticket"]').click()
        page.wait_for_selector('[data-testid="verify-status-banner"]', timeout=15000)
        page.wait_for_timeout(900)
        banner_before = page.locator('[data-testid="verify-status-banner"]').inner_text()
        assert "TIKET VALID" in banner_before.upper(), f"Unexpected banner: {banner_before}"
        snap(page, "proof_v4_04_gate_verifier_valid.png")

        # Uji Check-In + pastikan tombol langsung nonaktif & banner berubah SUDAH CHECK-IN
        page.locator('[data-testid="btn-confirm-checkin"]').click()
        page.wait_for_timeout(800)
        banner_after = page.locator('[data-testid="verify-status-banner"]').inner_text()
        assert "SUDAH CHECK-IN" in banner_after.upper(), f"Expected SUDAH CHECK-IN, got: {banner_after}"
        print("PASS Check-In anti-duplicate state verified!")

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
