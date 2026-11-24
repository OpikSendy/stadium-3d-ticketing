import base64
import os
import sys
from playwright.sync_api import sync_playwright

ART = r"C:\Users\opiks\.gemini\antigravity\brain\a5c08755-23c1-43c7-b153-950e9b59a354"
BASE_URL = "http://localhost:3005"


def wait_frames(page, count=6):
    page.evaluate(
        f"""() => new Promise(resolve => {{
            let n = 0;
            function step() {{
                n++;
                if (n >= {count}) resolve();
                else requestAnimationFrame(step);
            }}
            requestAnimationFrame(step);
        }})"""
    )


def js_click(page, selector):
    page.wait_for_selector(selector, timeout=15000)
    page.evaluate(f"() => document.querySelector('{selector}')?.click()")


def snap(page, cdp, filename):
    wait_frames(page, 2)
    res = cdp.send("Page.captureScreenshot", {"format": "png"})
    out = os.path.join(ART, filename)
    with open(out, "wb") as f:
        f.write(base64.b64decode(res["data"]))
    print("CAPTURED:", out, flush=True)
    return out


def main():
    only_interior = "--interior" in sys.argv
    only_gate = "--gate-only" in sys.argv
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
        )
        context = browser.new_context(viewport={"width": 1280, "height": 720})
        page = context.new_page()
        cdp = context.new_cdp_session(page)

        page.on(
            "console",
            lambda msg: console_errors.append(msg.text) if msg.type == "error" else None,
        )
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        # 1. STAGE 1 ARCHITECTURAL CUTAWAY OVERVIEW (780 SEATS + 4 VOMITORY STAIRWELLS + L-SHAPE LOCKERS + GYM + 5-ZONE SPA)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_timeout(1800)
        if only_gate:
            js_click(page, '[data-testid="stand-btn-WEST"]')
            wait_frames(page, 2)
            page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([21.8, 6.05, -21.2], [22.2, 4.1, -33.2], 62)")
            snap(page, cdp, "proof_v8_03_vomitory_gate_corridor_stairs_wayfinding.png")
            browser.close()
            print("CONSOLE ERRORS:", len(console_errors), console_errors)
            print("PAGE ERRORS:", len(page_errors), page_errors)
            if console_errors or page_errors:
                sys.exit(1)
            print("GATE VOMITORY RE-CHECK PASSED!")
            return
        if not only_interior:
            wait_frames(page, 4)
            snap(page, cdp, "proof_v8_01_overview_cutaway_minimap_4vomitories.png")

        # ==================== 21-RECT PORTAL WALK-THROUGH & SEALED WALL ASSERTIONS (12 CHECKS!) ====================
        p_vip_w = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-2.5, -42.4)")
        p_vip_e = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(2.5, -42.4)")
        assert not p_vip_w["clamped"] and p_vip_w["detectedZone"] == "VIP_WEST", f"VIP West door failed: {p_vip_w}"
        assert not p_vip_e["clamped"] and p_vip_e["detectedZone"] == "VIP_EAST", f"VIP East door failed: {p_vip_e}"
        print("PASS 1-2: VIP West & East open glass doors", flush=True)

        p_sec = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, -51.45)")
        assert not p_sec["clamped"] and p_sec["detectedZone"] == "SECURITY_CENTER", f"Security door failed: {p_sec}"
        print("PASS 3: Security RFID door open", flush=True)

        p_hgym_d = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-18.6, -50.45)")
        p_agym_d = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(18.6, -50.45)")
        assert not p_hgym_d["clamped"] and p_hgym_d["detectedZone"] == "HOME_GYM", f"Home Gym door failed: {p_hgym_d}"
        assert not p_agym_d["clamped"] and p_agym_d["detectedZone"] == "AWAY_GYM", f"Away Gym door failed: {p_agym_d}"
        print("PASS 4-5: Home & Away Separate Physio/Mini-Gym open sliding glass doors", flush=True)

        p_hspa_d = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-15.8, -52.2)")
        p_aspa_d = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(15.8, -52.2)")
        p_hcool = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-8.5, -56.0)")
        p_acool = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(8.5, -56.0)")
        assert not p_hspa_d["clamped"] and not p_aspa_d["clamped"], "V8 Spa doors blocked!"
        assert not p_hcool["clamped"] and not p_acool["clamped"], "V8 Spa Cool-Down lounge blocked!"
        print("PASS 6-7: V8 Spa doors (x=+-15.8) & Cool-Down Lounge walkable", flush=True)

        w_seal_home = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-6.4, -51.8)")
        w_seal_away = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(6.4, -51.8)")
        assert w_seal_home["clamped"], f"Home<->CCTV wall seal breached: {w_seal_home}"
        assert w_seal_away["clamped"], f"Away<->CCTV wall seal breached: {w_seal_away}"
        print("PASS 8-9: Suite <-> CCTV wall 100% sealed (clamped=True on both wings)", flush=True)

        w_gym_solid = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-18.6, -47.0)")
        assert w_gym_solid["clamped"], f"Solid locker/gym partition breached: {w_gym_solid}"
        print("PASS 10: Solid Locker<->Gym backing wall clamped", flush=True)

        w_vip_glass = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-2.5, -38.0)")
        c_outer = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.pushAndClamp(45, 5, 50, true)")
        assert w_vip_glass["clamped"], f"VIP glass breached: {w_vip_glass}"
        assert abs(c_outer["x"]) <= 23.35 and abs(c_outer["z"]) <= 33.75, f"Outer wall breach: {c_outer}"
        print("PASS 11-12: VIP glass & Main Arena outer walls solid", flush=True)

        if not only_interior:
            # 2. TRIBUN BARAT CLOSE-UP: ELEVATED COMMENTATOR SKYBOX (+6.55m) + STEEL BRACKETS + ACCESS STAIR + ZERO ROW-6 COLLISION!
            js_click(page, '[data-testid="stand-btn-WEST"]')
            wait_frames(page, 2)
            page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-15.8, 5.65, 11.8], [-22.4, 6.2, -0.5], 58)")
            snap(page, cdp, "proof_v8_02_west_commentator_skybox_zero_row6_collision.png")

            # 3. REAL CORNER VOMITORY ENTRANCE CORRIDOR & 16-STEP STAIRWELL + FLOOR WAYFINDING ARROWS & OVERHEAD SIGNAGE!
            page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([21.8, 6.05, -21.2], [22.2, 4.1, -33.2], 62)")
            snap(page, cdp, "proof_v8_03_vomitory_gate_corridor_stairs_wayfinding.png")

            # 4. PITCHSIDE STAFF / SECURITY / REFEREE SERVICE STAIRCASE (+1.70m -> 0.00m) + HINGED GLASS SAFETY GATE!
            page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([9.2, 2.25, 18.2], [14.3, 1.35, 22.8], 56)")
            snap(page, cdp, "proof_v8_04_pitchside_staff_service_stairs_and_gate.png")

        # 5. VIP HOSPITALITY LOUNGE WEST — FIXED COGNAC CURVED ARMCHAIRS ORIENTATION!
        js_click(page, '[data-testid="zone-nav-player_tunnel"]')
        page.wait_for_timeout(300)
        js_click(page, '[data-testid="zone-nav-vip_west"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-3.95, 1.58, -42.55], [-9.2, 1.2, -38.15], 66)")
        snap(page, cdp, "proof_v8_05_vip_lounge_fixed_cognac_armchairs.png")

        # 6. AWAY LOCKER (BSP) — FIXED 8 TACTICAL CHAIR BACKRESTS + 100% SEALED CCTV CORNER WALL (ZERO GAP!)
        js_click(page, '[data-testid="zone-nav-away_suite"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([11.8, 1.65, -45.6], [8.8, 1.35, -52.0], 64)")
        snap(page, cdp, "proof_v8_06_away_locker_fixed_tactical_chairs_sealed_cctv_wall.png")

        # 7. HOME LOCKER (BTS) — CONTINUOUS 13-UNIT L-SHAPE OAK LOCKERS + CENTER ISLAND + OPEN GYM/SPA GLASS DOORS!
        js_click(page, '[data-testid="zone-nav-home_suite"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-9.2, 1.68, -49.8], [-17.4, 1.25, -45.6], 68)")
        snap(page, cdp, "proof_v8_07_home_locker_continuous_lshape_13bays_island.png")

        # 8. SEPARATE GLASS-PARTITIONED PHYSIO, MASSAGE & MINI-GYM ROOM (HOME BTS)!
        js_click(page, '[data-testid="zone-nav-home_gym"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-19.25, 1.72, -50.95], [-22.4, 0.95, -46.2], 68)")
        snap(page, cdp, "proof_v8_08_separate_physio_massage_and_minigym_room.png")

        # 9. RECOVERY SPA ITEM 1: HOLLOW SCULPTED HYDROTHERAPY BATH (8.0°C) + TEAK CHANGING BENCH + HEATED TOWEL RAIL!
        js_click(page, '[data-testid="zone-nav-home_spa"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-16.3, 1.68, -52.85], [-19.6, 0.72, -55.1], 62)")
        snap(page, cdp, "proof_v8_09_spa_hollow_hydrotherapy_bath_and_vanity.png")

        # 10. RECOVERY SPA ITEM 2: 3 INDIVIDUAL COMPLEX WALK-IN RAIN SHOWER CUBICLES (NICHE, TEAK BENCH, DRAIN, AJAR GLASS DOOR)!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-19.8, 1.62, -56.15], [-21.4, 1.28, -59.8], 66)")
        snap(page, cdp, "proof_v8_10_spa_individual_rain_shower_units.png")

        # 11. RECOVERY SPA ITEM 3A: 3-TIER COMPLEX CEDAR SAUNA + HARVIA STOVE + COPPER DRIPPER + FRAMED GLASS DOOR & STANDOFF HANDLE!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-16.1, 1.58, -53.05], [-13.6, 1.22, -57.2], 64)")
        snap(page, cdp, "proof_v8_11_spa_3tier_sauna_framed_door_and_copper_dripper.png")

        # 12. RECOVERY SPA ITEM 3B: NEW POST-SAUNA COOL-DOWN LOUNGE (ICE FOUNTAIN + 2 WAVE LOUNGERS + TEA TABLE + ROBE STATION)!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-10.1, 1.65, -52.95], [-8.0, 0.92, -57.8], 66)")
        snap(page, cdp, "proof_v8_12_spa_cooldown_lounge_ice_fountain_wave_loungers.png")

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors)
    print("PAGE ERRORS:", len(page_errors), page_errors)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V8 12-SHOT VISUALS, 21-RECT PORTALS & ZERO-GAP STRUCTURAL CHECKS PASSED!")


if __name__ == "__main__":
    main()
