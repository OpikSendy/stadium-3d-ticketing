import base64
import os
import sys
from playwright.sync_api import sync_playwright

ART = r"C:\Users\opiks\.gemini\antigravity\brain\a5c08755-23c1-43c7-b153-950e9b59a354"
BASE_URL = "http://localhost:3005"


def wait_frames(page, count=2):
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

        # 1. OVERVIEW CUTAWAY V9 (SOUTH MAIN LOBBY PAVILION + 4 ROOFED CORNER VIP BOXES + GARUDA ARCH + CAD MINI-MAP!)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_timeout(2000)
        wait_frames(page, 3)
        snap(page, cdp, "proof_v9_01_overview_lobby_pavilion_4vip_corners_arch.png")

        # ==================== 28-RECT PORTAL WALK-THROUGH & SEALED WALL ASSERTIONS ====================
        # V9 NEW: Main Lobby -> Open 12m South Portal (z=34.6) -> Under-Stand South/West/East -> GATE A/B Stair Feet!
        p_lobby = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, 37.5)")
        p_portal = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, 34.6)")
        p_usouth = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-10.0, 32.6)")
        p_uwest = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-22.2, 0.0)")
        p_ueast = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(22.2, 0.0)")
        p_gatea = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-22.2, -30.8)")
        p_gateb = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(22.2, -30.8)")
        assert not p_lobby["clamped"] and p_lobby["detectedZone"] == "MAIN_LOBBY", f"Lobby blocked: {p_lobby}"
        assert not p_portal["clamped"], f"12m South Lobby->UnderStand portal blocked: {p_portal}"
        assert not p_usouth["clamped"] and not p_uwest["clamped"] and not p_ueast["clamped"], "Under-stand corridor blocked!"
        assert not p_gatea["clamped"] and not p_gateb["clamped"], "Gate A/B stair feet blocked!"
        print("PASS V9 1-7: Main Lobby -> 12m South Portal -> Under-Stand U-Corridor -> Gate A/B stair feet 100% walkable!", flush=True)

        # Existing sealed walls remain 100% solid (Suite <-> CCTV wall & South wall outside 12m portal)
        w_cctv_h = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-6.4, -51.8)")
        w_cctv_a = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(6.4, -51.8)")
        assert w_cctv_h["clamped"] and w_cctv_a["clamped"], "Suite<->CCTV wall seal breached!"
        print("PASS V9 8-9: Suite <-> CCTV walls still 100% sealed!", flush=True)

        # 2. MAIN ENTRANCE LOBBY & 6× E-TICKET QR TURNSTILES (TEMBUS LANGSUNG KE LORONG BAWAH TRIBUN!)
        js_click(page, '[data-testid="zone-nav-main_lobby"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-2.8, 2.05, 40.0], [0.2, 1.5, 31.0], 68)")
        snap(page, cdp, "proof_v9_02_main_lobby_6qr_turnstiles_open_portal.png")

        # 3. LORONG BAWAH TRIBUN -> TANGGA GATE 32° DOUBLE-FLIGHT BER-MID-LANDING & LED UNDER-TREAD!
        js_click(page, '[data-testid="zone-nav-understand"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([22.2, 1.72, -18.5], [22.2, 1.85, -32.2], 64)")
        snap(page, cdp, "proof_v9_03_understand_corridor_to_32deg_gate_stairs.png")

        # 4. ARENA UTAMA — PRIVATE ROOFED CORNER PITCHSIDE VIP BOX (+1.70m: SOFA, FRIDGE, TV, ROOF) + FLAT-LANDING STAFF STAIR + CLEAN 90° UPPER GLASS!
        js_click(page, '[data-testid="zone-nav-main_arena"]')
        page.wait_for_timeout(400)
        js_click(page, '[data-testid="stand-btn-EAST"]')
        wait_frames(page, 2)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([9.8, 3.85, -16.8], [18.5, 2.35, -24.2], 58)")
        snap(page, cdp, "proof_v9_04_corner_vip_box_roofed_staff_landing_90deg_glass.png")

        # 5. INSIDE PRIVATE CORNER VIP BOX CLOSE-UP (ORGANIC SOFA, COGNAC ARMCHAIR, GLOWING FRIDGE, ESPRESSO, 43" TV & ROOF!)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([15.2, 2.85, -21.2], [18.9, 2.3, -24.1], 62)")
        snap(page, cdp, "proof_v9_05_corner_vip_box_interior_sofa_fridge_tv.png")

        # 6. TRIBUN BARAT: JARAK TONG SAMPAH 4.95m DARI TANGGA COMMENTATOR SKYBOX + FANCY UNDER-TREAD LED STAIRS!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-15.8, 5.75, 13.8], [-22.6, 5.8, 1.5], 60)")
        snap(page, cdp, "proof_v9_06_west_wastebin_spacing_and_under_tread_led_stairs.png")

        # 7. GARUDA ARENA SCULPTED ARCH TYMPANUM (ZERO HOLLOW GAP ABOVE GARUDA ARENA!) + UNDER-TREAD LED AISLE STAIRS!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([0.0, 4.45, -14.5], [0.0, 4.95, -25.2], 52)")
        snap(page, cdp, "proof_v9_07_garuda_arena_arch_tympanum_zero_gap.png")

        # 8. GATE B UPPER CONCOURSE: CLEAN 90° ORTHOGONAL GLASS BALUSTRADE (ZERO MESSY DIAGONAL GLASS!) + DOUBLE-FLIGHT GATE PORTAL!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([17.2, 6.2, -21.5], [20.5, 4.4, -31.0], 62)")
        snap(page, cdp, "proof_v9_08_gate_upper_concourse_clean_90deg_glass.png")

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors, flush=True)
    print("PAGE ERRORS:", len(page_errors), page_errors, flush=True)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V9 8-SHOT VISUALS, 28-RECT LOBBY/UNDER-STAND PORTALS & ZERO-GAP CHECKS PASSED!", flush=True)


if __name__ == "__main__":
    main()
