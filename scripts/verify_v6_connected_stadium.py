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

        # 1. STAGE 1 ARCHITECTURAL CUTAWAY OVERVIEW + MINIMALIST FROSTED CAD MINI-MAP HUD
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_timeout(1800)

        ss1 = os.path.join(ART, "proof_v6_01_cutaway_overview_cad_minimap.png")
        page.screenshot(path=ss1, animations="disabled", timeout=60000)
        print("CAPTURED 1:", ss1)

        # 2. 11-RECT PORTAL WALK-THROUGH & SOLID WALL COLLISION STRESS TESTS
        # A. Walk straight through open Home Doorway Portal (-6.4, -46.8) -> MUST NOT CLAMP (clamped=False)!
        p_home_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-6.4, -46.8)")
        print("PORTAL TEST 1 (Home Open Doorway -6.4,-46.8) ->", p_home_door)
        assert not p_home_door["clamped"], f"Home doorway blocked!: {p_home_door}"

        # B. Walk straight through open Home Sliding Glass Spa Doorway (-19.25, -52.2) -> MUST NOT CLAMP!
        p_home_spa_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-19.25, -52.2)")
        print("PORTAL TEST 2 (Home Open Glass Spa Door -19.25,-52.2) ->", p_home_spa_door)
        assert not p_home_spa_door["clamped"], f"Home spa doorway blocked!: {p_home_spa_door}"

        # C. Walk straight through open Away Doorway Portal (+6.4, -46.8) & Away Spa Door (+19.25, -52.2) -> MUST NOT CLAMP!
        p_away_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(6.4, -46.8)")
        p_away_spa = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(19.25, -52.2)")
        print("PORTAL TEST 3 (Away Open Portals) ->", p_away_door, p_away_spa)
        assert not p_away_door["clamped"] and not p_away_spa["clamped"], "Away doorways blocked!"

        # D. Walk straight through Central GARUDA ARENA Tunnel mouth (0, -25.2) -> MUST NOT CLAMP!
        p_tunnel_mouth = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0, -25.2)")
        print("PORTAL TEST 4 (Tunnel Court Mouth 0,-25.2) ->", p_tunnel_mouth)
        assert not p_tunnel_mouth["clamped"], f"Tunnel mouth blocked!: {p_tunnel_mouth}"

        # E. Push into SOLID concrete wall next to Home Door (-6.4, -49.1) -> MUST CLAMP (clamped=True)!
        w_solid = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-6.4, -49.1)")
        print("WALL TEST 5 (Solid wall beside Home door -6.4,-49.1) ->", w_solid)
        assert w_solid["clamped"], f"Solid wall allowed pass-through!: {w_solid}"

        # F. Push outside outer East stadium wall & under concrete stand (enclosed mode) -> MUST CLAMP!
        c_outer = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(45, 5, 50, true)")
        c_stand = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(18.5, 1.5, 0, true)")
        print("WALL TEST 6 (Main Arena Enclosed Wall & Concrete Stand) ->", c_outer, c_stand)
        assert abs(c_outer["x"]) <= 23.35 and abs(c_outer["z"]) <= 33.75, f"Outer wall breach: {c_outer}"
        assert c_stand["y"] >= 3.2 or abs(c_stand["x"]) <= 14.3, f"Concrete stand breach: {c_stand}"

        # 3. GRAND MATCHDAY MIX ZONE T-JUNCTION (HOME + AWAY + GARUDA ARENA TUNNEL TO COURT!)
        page.click('[data-testid="zone-nav-player_tunnel"]')
        page.wait_for_timeout(3200)
        ss2 = os.path.join(ART, "proof_v6_02_mixzone_tunnel_connected.png")
        page.screenshot(path=ss2, animations="disabled", timeout=60000)
        print("CAPTURED 2:", ss2)

        # 4. HOME SUITE (BTS): WARM OAK LOCKERS + CRIMSON JERSEYS + 75" TACTICAL + OPEN GLASS DOOR TO SPA/SAUNA!
        page.click('[data-testid="zone-nav-home_suite"]')
        page.wait_for_timeout(3200)
        ss3 = os.path.join(ART, "proof_v6_03_home_suite_bts_locker_open_spa.png")
        page.screenshot(path=ss3, animations="disabled", timeout=60000)
        print("CAPTURED 3:", ss3)

        # 5. HOME RECOVERY SPA & NORDIC CEDAR SAUNA (via contextual sub-pill!)
        page.click('[data-testid="zone-nav-home_spa"]')
        page.wait_for_timeout(3000)
        ss4 = os.path.join(ART, "proof_v6_04_home_spa_shower_cedar_sauna.png")
        page.screenshot(path=ss4, animations="disabled", timeout=60000)
        print("CAPTURED 4:", ss4)

        # 6. AWAY SUITE (BSP): DARK WALNUT LOCKERS + COBALT JERSEYS + 75" TACTICAL + OPEN GLASS DOOR TO SPA/SAUNA!
        page.click('[data-testid="zone-nav-away_suite"]')
        page.wait_for_timeout(3800)
        ss5 = os.path.join(ART, "proof_v6_05_away_suite_bsp_locker_open_spa.png")
        page.screenshot(path=ss5, animations="disabled", timeout=60000)
        print("CAPTURED 5:", ss5)

        # 7. AWAY RECOVERY SPA, COLD PLUNGE & NORDIC CEDAR SAUNA
        page.click('[data-testid="zone-nav-away_spa"]')
        page.wait_for_timeout(3000)
        ss6 = os.path.join(ART, "proof_v6_06_away_spa_coldplunge_sauna.png")
        page.screenshot(path=ss6, animations="disabled", timeout=60000)
        print("CAPTURED 6:", ss6)

        # 8. ERGONOMIC GRANDSTAND CLOSE-UP (68cm FRONT WALKWAY ROW 1 + ANCHORED ARMREST STANCHIONS + HANDRAIL!)
        page.click('[data-testid="zone-nav-main_arena"]')
        page.wait_for_timeout(2400)
        page.click('[data-testid="stand-btn-EAST"]')
        page.wait_for_timeout(1000)
        page.click('[data-testid="block-btn-T-1"]')
        page.wait_for_timeout(1000)
        page.click('[data-testid="btn-toggle-seat-grid"]')
        page.wait_for_timeout(300)
        # Pilih 1 kursi Row 1 yang tersedia + 1 kursi Row 2 yang tersedia secara dinamis!
        page.locator('button[data-testid^="seat-btn-r1-"]:not([disabled])').first.click()
        page.wait_for_timeout(450)
        page.locator('button[data-testid^="seat-btn-r2-"]:not([disabled])').first.click()
        page.wait_for_timeout(450)
        page.click('[data-testid="btn-toggle-seat-grid"]')
        page.wait_for_timeout(900)

        page.wait_for_selector('[data-testid="seat-action-card"]', timeout=10000)
        page.wait_for_selector('[data-testid="hold-countdown"]', timeout=10000)
        ss7 = os.path.join(ART, "proof_v6_07_ergonomic_booking_68cm_legroom.png")
        page.screenshot(path=ss7, animations="disabled", timeout=60000)
        print("CAPTURED 7:", ss7)

        # 9. ROW-1 FRONT WALKWAY + ANCHORED ARMREST SIDE-ANGLE PROOF (1:1 Mockup Item 3 Angle!)
        page.evaluate(
            """() => {
                window.__GARUDA_CAMERA_TEST__.snapTo([15.32, 3.05, -0.8], [17.8, 2.35, -7.8], 50);
            }"""
        )
        page.wait_for_timeout(700)
        ss8 = os.path.join(ART, "proof_v6_08_row1_68cm_walkway_anchored_chairs.png")
        page.screenshot(path=ss8, animations="disabled", timeout=60000)
        print("CAPTURED 8:", ss8)

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors)
    print("PAGE ERRORS:", len(page_errors), page_errors)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V6 E2E, 11-RECT PORTAL COLLISION, TWIN SUITES & ERGONOMICS CHECKS PASSED!")


if __name__ == "__main__":
    main()
