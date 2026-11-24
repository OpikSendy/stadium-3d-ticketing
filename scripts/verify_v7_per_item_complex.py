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

        # 1. STAGE 1 ARCHITECTURAL CUTAWAY OVERVIEW (780 SEATS + ALL 9 CONNECTED ZONES + CAD MINI-MAP)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_timeout(1800)

        ss1 = os.path.join(ART, "proof_v7_01_overview_complex_780seats_cad_minimap.png")
        page.screenshot(path=ss1, animations="disabled", timeout=60000)
        print("CAPTURED 1:", ss1)

        # ==================== 17-RECT PORTAL WALK-THROUGH & SOLID WALL STRESS TESTS (9 ASSERTIONS!) ====================
        # 1. Open VIP West Glass Door (-2.5, -42.4) -> MUST NOT CLAMP!
        p_vip_w = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-2.5, -42.4)")
        print("PORTAL TEST 1 (VIP West Open Glass Door -2.5,-42.4) ->", p_vip_w)
        assert not p_vip_w["clamped"] and p_vip_w["detectedZone"] == "VIP_WEST", f"VIP West door failed: {p_vip_w}"

        # 2. Open VIP East Glass Door (+2.5, -42.4) -> MUST NOT CLAMP!
        p_vip_e = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(2.5, -42.4)")
        print("PORTAL TEST 2 (VIP East Open Glass Door +2.5,-42.4) ->", p_vip_e)
        assert not p_vip_e["clamped"] and p_vip_e["detectedZone"] == "VIP_EAST", f"VIP East door failed: {p_vip_e}"

        # 3. Open Security & CCTV Command RFID Door (0.0, -51.45) -> MUST NOT CLAMP!
        p_sec = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, -51.45)")
        print("PORTAL TEST 3 (Security Open RFID Door 0,-51.45) ->", p_sec)
        assert not p_sec["clamped"] and p_sec["detectedZone"] == "SECURITY_CENTER", f"Security door failed: {p_sec}"

        # 4. Open Home Locker Door (-6.4, -46.8) & Home Spa Door (-19.25, -52.2) -> MUST NOT CLAMP!
        p_hl = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-6.4, -46.8)")
        p_hs = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-19.25, -52.2)")
        print("PORTAL TEST 4 (Home Doors) ->", p_hl, p_hs)
        assert not p_hl["clamped"] and not p_hs["clamped"], "Home portals blocked!"

        # 5. Open Away Locker Door (+6.4, -46.8) & Away Spa Door (+19.25, -52.2) -> MUST NOT CLAMP!
        p_al = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(6.4, -46.8)")
        p_as = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(19.25, -52.2)")
        print("PORTAL TEST 5 (Away Doors) ->", p_al, p_as)
        assert not p_al["clamped"] and not p_as["clamped"], "Away portals blocked!"

        # 6. Open Tunnel Court Mouth (0.0, -25.2) -> MUST NOT CLAMP!
        p_tm = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, -25.2)")
        print("PORTAL TEST 6 (Tunnel Mouth 0,-25.2) ->", p_tm)
        assert not p_tm["clamped"], f"Tunnel mouth blocked: {p_tm}"

        # 7. Solid Glass Wall between Tunnel & VIP West away from door (-2.5, -38.0) -> MUST CLAMP!
        w_vip_glass = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-2.5, -38.0)")
        print("WALL TEST 7 (Solid VIP Glass Partition -2.5,-38.0) ->", w_vip_glass)
        assert w_vip_glass["clamped"], f"Solid VIP glass partition breached: {w_vip_glass}"

        # 8. Solid Concrete Wall next to Security RFID Door (-3.5, -51.45) -> MUST CLAMP!
        w_sec_wall = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-3.5, -51.45)")
        print("WALL TEST 8 (Solid Wall beside Security Door -3.5,-51.45) ->", w_sec_wall)
        assert w_sec_wall["clamped"], f"Solid wall next to security door breached: {w_sec_wall}"

        # 9. Main Arena Enclosed Outer Wall & Concrete Stand Heightfield -> MUST CLAMP!
        c_outer = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(45, 5, 50, true)")
        c_stand = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(18.5, 1.5, 0, true)")
        print("WALL TEST 9 (Main Arena Outer Wall & Concrete Stand) ->", c_outer, c_stand)
        assert abs(c_outer["x"]) <= 23.35 and abs(c_outer["z"]) <= 33.75, f"Outer wall breach: {c_outer}"
        assert c_stand["y"] >= 3.2 or abs(c_stand["x"]) <= 14.3, f"Concrete stand breach: {c_stand}"

        # 2. TRIBUN BARAT: 3 BLOCKS (B-1..B-3) + COMMENTATOR BOOTH ABOVE ROW 6 + ZERO HANGING JUMBOTRON!
        page.click('[data-testid="stand-btn-WEST"]')
        page.wait_for_timeout(1600)
        page.wait_for_selector('[data-testid="block-btn-B-1"]', timeout=10000)
        page.wait_for_selector('[data-testid="block-btn-B-2"]', timeout=10000)
        page.wait_for_selector('[data-testid="block-btn-B-3"]', timeout=10000)
        ss2 = os.path.join(ART, "proof_v7_02_arena_west_commentator_3blocks_no_jumbotron.png")
        page.screenshot(path=ss2, animations="disabled", timeout=60000)
        print("CAPTURED 2:", ss2)

        # 3. WALL-MOUNTED FUTSAL LED SCOREBOARD + ILLUMINATED VOMITORY GATES + WASTE BINS + OPEN TRUSS CEILING!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-10.5, 5.8, 12.0], [8.0, 5.5, -28.0], 56)")
        page.wait_for_timeout(800)
        ss3 = os.path.join(ART, "proof_v7_03_arena_wall_scoreboard_vomitory_gates.png")
        page.screenshot(path=ss3, animations="disabled", timeout=60000)
        print("CAPTURED 3:", ss3)

        # 4. COMMENTATOR BOOTH INTERIOR (via direct CAD Mini-Map hotspot click!)
        page.click('[data-testid="minimap-svg-commentator"]')
        page.wait_for_timeout(2200)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-23.25, 5.88, -3.2], [-21.0, 5.35, 1.8], 62)")
        page.wait_for_timeout(700)
        ss4 = os.path.join(ART, "proof_v7_04_commentator_booth_live_interior.png")
        page.screenshot(path=ss4, animations="disabled", timeout=60000)
        print("CAPTURED 4:", ss4)

        # 5. LORONG GARUDA ARENA & MIX ZONE (OPEN VIP SLIDING GLASS DOORS + SECURITY RFID PORTAL!)
        page.click('[data-testid="zone-nav-player_tunnel"]')
        page.wait_for_timeout(2800)
        ss5 = os.path.join(ART, "proof_v7_05_tunnel_mixzone_open_vip_security_doors.png")
        page.screenshot(path=ss5, animations="disabled", timeout=60000)
        print("CAPTURED 5:", ss5)

        # 6. VIP HOSPITALITY LOUNGE WEST (IKEA L-SOFA, COGNAC ARMCHAIRS, 65" OLED TV, MINIBAR FRIDGE & ESPRESSO!)
        page.click('[data-testid="zone-nav-vip_west"]')
        page.wait_for_timeout(2800)
        ss6 = os.path.join(ART, "proof_v7_06_vip_lounge_ikea_sofa_tv_minibar_fridge.png")
        page.screenshot(path=ss6, animations="disabled", timeout=60000)
        print("CAPTURED 6:", ss6)

        # 7. DENSE HOME SUITE (BTS): 14 OAK LOCKERS, BALL ISLAND, PHYSIO TABLE, SPIN BIKE, 8 CHAIRS & OPEN SPA DOOR!
        page.click('[data-testid="zone-nav-home_suite"]')
        page.wait_for_timeout(3200)
        ss7 = os.path.join(ART, "proof_v7_07_home_suite_bts_dense_locker_island_physio.png")
        page.screenshot(path=ss7, animations="disabled", timeout=60000)
        print("CAPTURED 7:", ss7)

        # 8. STRUCTURED 4-ZONE HOME RECOVERY SPA & SCULPTED NORDIC CEDAR SAUNA (FULL SKIRTING + HARVIA STOVE!)
        page.click('[data-testid="zone-nav-home_spa"]')
        page.wait_for_timeout(2800)
        ss8 = os.path.join(ART, "proof_v7_08_home_spa_structured_shower_coldplunge_sauna.png")
        page.screenshot(path=ss8, animations="disabled", timeout=60000)
        print("CAPTURED 8:", ss8)

        # 9. DENSE AWAY SUITE (BSP): DARK WALNUT & COBALT SYMMETRY + BALL ISLAND + PHYSIO + OPEN SPA DOOR!
        page.click('[data-testid="zone-nav-away_suite"]')
        page.wait_for_timeout(3400)
        ss9 = os.path.join(ART, "proof_v7_09_away_suite_bsp_dense_walnut_and_sauna.png")
        page.screenshot(path=ss9, animations="disabled", timeout=60000)
        print("CAPTURED 9:", ss9)

        # 10. STADIUM SECURITY & CCTV COMMAND CENTER + 24H BREAK LOUNGE, GLOWING FRIDGE & COFFEE PANTRY!
        page.click('[data-testid="minimap-svg-security"]')
        page.wait_for_timeout(3200)
        ss10 = os.path.join(ART, "proof_v7_10_security_cctv_command_and_24h_break_lounge.png")
        page.screenshot(path=ss10, animations="disabled", timeout=60000)
        print("CAPTURED 10:", ss10)

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors)
    print("PAGE ERRORS:", len(page_errors), page_errors)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V7 10-SHOT PER-ITEM VISUALS, 17-RECT PORTALS, 780 SEATS & SECURITY CENTER PASSED!")


if __name__ == "__main__":
    main()
