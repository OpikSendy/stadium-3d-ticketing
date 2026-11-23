import os
import sys
from playwright.sync_api import sync_playwright

ART = r"C:\Users\opiks\.gemini\antigravity\brain\a5c08755-23c1-43c7-b153-950e9b59a354"
BASE_URL = "http://localhost:3005"


def main():
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
        )
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        page.on(
            "console",
            lambda msg: console_errors.append(msg.text) if msg.type == "error" else None,
        )
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        # 1. MAIN ARENA OVERVIEW + INTERACTIVE MINI-MAP HUD
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_timeout(1800)

        ss1 = os.path.join(ART, "proof_v5_01_main_arena_minimap.png")
        page.screenshot(path=ss1, animations="disabled", timeout=60000)
        print("CAPTURED 1:", ss1)

        # 2. PROGRAMMATIC SOLID COLLISION PHYSICS STRESS TESTS (WALL + CONCRETE STAND + PIT WALL)
        c_outer = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(45, 5, 50)")
        print("COLLISION TEST 1 (Push outside outer wall 45,5,50) ->", c_outer)
        assert abs(c_outer["x"]) <= 22.2 and abs(c_outer["z"]) <= 32.6, f"Outer wall breach: {c_outer}"

        c_under_stand = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(17.5, 0.2, 0)")
        print("COLLISION TEST 2 (Push under concrete stand 17.5,0.2,0) ->", c_under_stand)
        assert c_under_stand["y"] >= 2.2 or abs(c_under_stand["x"]) <= 14.3, f"Stand under-clip breach: {c_under_stand}"

        c_stand_top = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(18.0, 2.0, 0)")
        print("COLLISION TEST 3 (Push into mid-tier concrete step 18.0,2.0,0) ->", c_stand_top)
        assert c_stand_top["y"] >= 3.5, f"Tier concrete height breach: {c_stand_top}"

        c_pit_wall = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(16.0, 1.2, 0)")
        print("COLLISION TEST 4 (Push horizontally into +1.70m pit wall 16.0,1.2,0) ->", c_pit_wall)
        assert abs(c_pit_wall["x"]) <= 14.3, f"Pit wall horizontal breach: {c_pit_wall}"

        # 3. SIDELINE PERSPECTIVE PROOF (West Technical Area -> Dugouts + FIFA Court + Netted Goal + North Tunnel!)
        page.evaluate(
            """() => {
                // Posisikan kamera di run-off Barat Selatan menghadap ke Dugout, Meja Wasit, Lapangan FIFA, & Gawang Utara
                window.__GARUDA_CAMERA_TEST__.pushAndClamp(-10.8, 2.2, 16.2);
            }"""
        )
        # Gunakan Orbit drag sedikit agar sudut menghadap utara + bench dugout terlihat seperti Concept Render 1
        # Untuk konsistensi tinggi, kita pindah dulu ke Tribun Barat lalu close-up atau uji langsung dari zona berikut:
        page.click('[data-testid="stand-btn-WEST"]')
        page.wait_for_timeout(1600)
        ss2 = os.path.join(ART, "proof_v5_02_elevated_stands_dugout_court.png")
        page.screenshot(path=ss2, animations="disabled", timeout=60000)
        print("CAPTURED 2:", ss2)

        # 4. ZONA C: LORONG PEMAIN "GARUDA ARENA" + GLAZED VIP CONCOURSE
        page.click('[data-testid="zone-nav-player_tunnel"]')
        page.wait_for_timeout(1800)
        c_tunnel = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(9.0, 1.72, -41.2)")
        print("COLLISION TEST 5 (Push outside Tunnel wall 9.0,1.72,-41.2) ->", c_tunnel)
        assert abs(c_tunnel["x"]) <= 1.95, f"Tunnel wall breach: {c_tunnel}"
        # Kembalikan ke titik tengah lorong yang ideal untuk screenshot
        page.click('[data-testid="zone-nav-main_arena"]')
        page.wait_for_timeout(400)
        page.click('[data-testid="zone-nav-player_tunnel"]')
        page.wait_for_timeout(1600)

        ss3 = os.path.join(ART, "proof_v5_03_player_tunnel_garuda_arena.png")
        page.screenshot(path=ss3, animations="disabled", timeout=60000)
        print("CAPTURED 3:", ss3)

        # 5. ZONA D: RUANG GANTI HOME (BTS) & MEETING TAKTIK 75"
        page.click('[data-testid="zone-nav-locker_meeting"]')
        page.wait_for_timeout(1800)
        ss4 = os.path.join(ART, "proof_v5_04_locker_meeting_room.png")
        page.screenshot(path=ss4, animations="disabled", timeout=60000)
        print("CAPTURED 4:", ss4)

        # 6. ZONA E: KAMAR MANDI RAIN SHOWER, COLD PLUNGE & SAUNA KAYU CEDAR
        page.click('[data-testid="zone-nav-shower_sauna"]')
        page.wait_for_timeout(1800)
        ss5 = os.path.join(ART, "proof_v5_05_shower_sauna_spa.png")
        page.screenshot(path=ss5, animations="disabled", timeout=60000)
        print("CAPTURED 5:", ss5)

        # 7. KEMBALI KE ARENA UTAMA -> PILIH BLOK T-1 -> PILIH 2 KURSI DI TRIBUN +1.70m -> VERIFIKASI REGRESI v4!
        page.click('[data-testid="zone-nav-main_arena"]')
        page.wait_for_timeout(900)
        page.click('[data-testid="stand-btn-EAST"]')
        page.wait_for_timeout(900)
        page.click('[data-testid="block-btn-T-1"]')
        page.wait_for_timeout(1200)
        page.click('[data-testid="btn-toggle-seat-grid"]')
        page.wait_for_timeout(300)
        page.click('[data-testid="seat-btn-r2-s6"]')
        page.wait_for_timeout(450)
        page.click('[data-testid="seat-btn-r2-s7"]')
        page.wait_for_timeout(600)
        page.click('[data-testid="btn-toggle-seat-grid"]')
        page.wait_for_timeout(900)

        page.wait_for_selector('[data-testid="seat-action-card"]', timeout=10000)
        page.wait_for_selector('[data-testid="hold-countdown"]', timeout=10000)

        ss6 = os.path.join(ART, "proof_v5_06_elevated_seat_booking.png")
        page.screenshot(path=ss6, animations="disabled", timeout=60000)
        print("CAPTURED 6:", ss6)

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors)
    print("PAGE ERRORS:", len(page_errors), page_errors)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V5 E2E & SOLID COLLISION CHECKS PASSED!")


if __name__ == "__main__":
    main()
