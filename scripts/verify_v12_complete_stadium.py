import base64
import os
import sys
from playwright.sync_api import sync_playwright

ART = r"C:\Users\opiks\.gemini\antigravity\brain\a5c08755-23c1-43c7-b153-950e9b59a354"
BASE_URL = "http://localhost:3005"


def wait_dom(page, selector, timeout_ms=120000):
    page.wait_for_function(
        f"(sel) => Boolean(document.querySelector(sel))",
        arg=selector,
        timeout=timeout_ms,
    )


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


def js_click(page, selector, frames=1):
    wait_dom(page, selector)
    page.evaluate(f"() => document.querySelector('{selector}')?.click()")
    if frames > 0:
        wait_frames(page, frames)


def ensure_minimap(page, expanded: bool):
    if expanded:
        if page.query_selector('[data-testid="btn-expand-minimap"]'):
            js_click(page, '[data-testid="btn-expand-minimap"]', frames=1)
            wait_dom(page, '[data-testid="arena-minimap"]')
    else:
        if page.query_selector('[data-testid="btn-collapse-minimap"]'):
            js_click(page, '[data-testid="btn-collapse-minimap"]', frames=1)
            wait_dom(page, '[data-testid="btn-expand-minimap"]')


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
    webgl_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl"],
        )
        context = browser.new_context(viewport={"width": 1280, "height": 720})
        page = context.new_page()
        cdp = context.new_cdp_session(page)

        def on_console(msg):
            if msg.type == "error":
                console_errors.append(msg.text)
            txt = msg.text.lower()
            if "webgl" in txt and ("error" in txt or "lost" in txt or "fail" in txt):
                webgl_errors.append(msg.text)

        page.on("console", on_console)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        # ==================== GROUP A: OVERVIEW CUTAWAY (SHOTS 01 & 06) ====================
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=60000)
        wait_dom(page, '[data-testid="dock-stands"]')
        wait_dom(page, '[data-testid="arena-minimap"]')
        page.wait_for_function("() => Boolean(window.__GARUDA_CAMERA_TEST__)", timeout=60000)
        page.wait_for_timeout(1000)

        canvas_ok = page.evaluate(
            """() => {
                const c = document.querySelector('canvas');
                if (!c || c.width === 0 || c.height === 0) return { ok: false, reason: 'missing or zero canvas' };
                const gl = c.getContext('webgl2') || c.getContext('webgl');
                if (!gl) return { ok: false, reason: 'no webgl context' };
                if (gl.isContextLost()) return { ok: false, reason: 'webgl context lost' };
                return { ok: true, width: c.width, height: c.height };
            }"""
        )
        assert canvas_ok["ok"], f"WebGL canvas check failed: {canvas_ok}"
        print("WEBGL CANVAS OK:", canvas_ok, flush=True)

        # 1. OVERVIEW CAMPUS & 68x88m CUTAWAY STADIUM + HUD & MINIMAP V12
        snap(page, cdp, "proof_v12_01_overview_campus_cutaway.png")

        # V12 PORTAL WALK-THROUGH & SEALED BOUNDARY ASSERTIONS
        walk_checks = [
            ("bus_corridor_mid", -46.0, 0.0, False, "PLAYER_TUNNEL"),
            ("bus_doors", -51.0, 0.0, False, "PLAYER_TUNNEL"),
            ("mix_zone", -38.0, 0.0, False, "PLAYER_TUNNEL"),
            ("west_player_ramp", -20.0, 0.0, False, "PLAYER_TUNNEL"),
            ("home_door", -42.5, 5.0, False, "HOME_LOCKER"),
            ("home_locker", -42.0, 12.5, False, "HOME_LOCKER"),
            ("home_gym", -42.0, 21.0, False, "HOME_GYM"),
            ("home_spa", -50.0, 15.5, False, "HOME_SPA"),
            ("away_door", -42.5, -5.0, False, "AWAY_LOCKER"),
            ("away_locker", -42.0, -12.5, False, "AWAY_LOCKER"),
            ("away_gym", -42.0, -21.0, False, "AWAY_GYM"),
            ("nw_security_room", -46.0, -27.0, False, "SECURITY_CENTER"),
            ("nw_security_door", -42.0, -24.0, False, "SECURITY_CENTER"),
            ("nw_security_door_threshold", -42.0, -23.8, True, "SECURITY_CENTER"),
            ("south_atrium", 0.0, 49.0, False, "MAIN_LOBBY"),
            ("east_concourse_78m", 29.0, 0.0, False, "UNDERSTAND_CORRIDOR"),
            ("east_alcove_mushola", 23.5, 3.1, False, "UNDERSTAND_CORRIDOR"),
            ("west_concourse_south", -29.0, 15.0, False, "WEST_PROMENADE"),
            ("west_concourse_north", -29.0, -15.0, False, "WEST_PROMENADE"),
        ]
        for name, wx, wz, exp_clamped, exp_zone in walk_checks:
            res = page.evaluate(f"() => window.__GARUDA_CAMERA_TEST__.testPortalWalk({wx}, {wz})")
            assert res["clamped"] == exp_clamped, f"Walk check '{name}' clamp mismatch: {res}"
            if exp_zone:
                assert res["detectedZone"] == exp_zone, f"Walk check '{name}' zone mismatch: {res}"
            print(f"PASS WALK [{name}]: {res}", flush=True)

        sealed_checks = [
            ("sterile_west_tunnel_wall_north", -29.0, -2.40),
            ("sterile_west_tunnel_wall_south", -29.0, 2.40),
            ("outside_east_outer_wall", 34.5, 0.0),
            ("outside_nw_security_west", -55.0, -27.0),
            ("court_pit_to_east_alcove_wall", 18.0, 0.0),
            ("home_gym_south_outer_wall", -42.0, 25.5),
        ]
        for name, sx, sz in sealed_checks:
            res = page.evaluate(f"() => window.__GARUDA_CAMERA_TEST__.testPortalWalk({sx}, {sz})")
            assert res["clamped"], f"Sealed boundary '{name}' breached: {res}"
            print(f"PASS SEALED [{name}]: {res}", flush=True)

        # MiniMap collapse/expand UI check + Shot 06 (Cutaway BOH Lockers + NW Security)
        ensure_minimap(page, False)
        print("PASS UI: MiniMap collapse OK", flush=True)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-68.0, 28.0, -34.0], [-43.0, 2.0, -10.0], 56)")
        snap(page, cdp, "proof_v12_06_lockers_and_nw_security.png")
        ensure_minimap(page, True)
        print("PASS UI: MiniMap expand OK", flush=True)

        # ==================== GROUP B: EXTERIOR CAMPUS (SHOTS 02 & 03) ====================
        js_click(page, '[data-testid="zone-nav-exterior_campus"]')
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="EXTERIOR_CAMPUS"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([46.0, 17.5, 86.0], [0.0, 7.0, 20.0], 48)")
        snap(page, cdp, "proof_v12_02_exterior_nonboxy_facade.png")

        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-10.0, 24.0, 102.0], [-2.0, 1.5, 42.0], 66)")
        snap(page, cdp, "proof_v12_03_campus_parking_vehicles.png")

        # ==================== GROUP C: ARENA BOWL STAND MODE (SHOTS 04 & 11) ====================
        ensure_minimap(page, True)
        js_click(page, '[data-testid="zone-nav-main_arena"]', frames=0)
        js_click(page, '[data-testid="stand-btn-EAST"]', frames=1)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-19.5, 8.6, 22.0], [15.0, 4.8, -3.0], 62)")
        snap(page, cdp, "proof_v12_04_arena_bowl_9rows_court.png")

        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([10.8, 4.2, 16.8], [18.9, 2.35, 23.75], 56)")
        snap(page, cdp, "proof_v12_11_corner_decks_185.png")

        # Verify stand-btn-WEST and btn-back-overview UI navigation
        js_click(page, '[data-testid="btn-back-overview"]', frames=0)
        js_click(page, '[data-testid="stand-btn-WEST"]', frames=0)
        js_click(page, '[data-testid="btn-back-overview"]', frames=1)
        wait_dom(page, '[data-testid="dock-stands"]')
        print("PASS UI: stand-btn-EAST / stand-btn-WEST / btn-back-overview OK", flush=True)

        # ==================== GROUP D: WEST BOH CORRIDOR & SUITES (SHOT 05) ====================
        ensure_minimap(page, True)
        js_click(page, '[data-testid="zone-nav-player_tunnel"]')
        wait_dom(page, '[data-testid="zone-nav-security_center"]')
        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-50.8, 2.52, 0.0], [-34.0, 1.85, 0.0], 68)")
        snap(page, cdp, "proof_v12_05_west_bus_to_locker_corridor.png")

        ensure_minimap(page, True)
        js_click(page, '[data-testid="zone-nav-security_center"]', frames=0)
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="SECURITY_CENTER"]')
        js_click(page, '[data-testid="zone-nav-team_suites"]', frames=0)
        js_click(page, '[data-testid="zone-nav-home_locker"]', frames=1)
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="HOME_LOCKER"]')
        print("PASS UI: player_tunnel / security_center / team_suites / home_locker OK", flush=True)

        # ==================== GROUP E: GRAND CONCOURSE & ALCOVES (SHOTS 07, 08 & 12) ====================
        js_click(page, '[data-testid="zone-nav-main_lobby"]', frames=0)
        js_click(page, '[data-testid="zone-nav-understand"]', frames=1)
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="UNDERSTAND_CORRIDOR"]')
        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([31.4, 2.25, 22.0], [23.8, 1.85, 8.5], 66)")
        snap(page, cdp, "proof_v12_07_grand_concourse_alcoves.png")

        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([32.8, 2.20, 1.8], [23.5, 1.55, -4.5], 74)")
        snap(page, cdp, "proof_v12_08_wudhu_mushola_toilet_separation.png")

        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([31.5, 2.10, -18.5], [23.5, 1.65, -24.3], 64)")
        snap(page, cdp, "proof_v12_12_ground_corner_rooms.png")

        # ==================== GROUP F: SKY-LOUNGE VIP (SHOT 09) ====================
        ensure_minimap(page, True)
        js_click(page, '[data-testid="zone-nav-sky_vip_resto"]')
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="SKY_VIP_RESTO"]')
        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([29.8, 9.85, 13.5], [24.2, 8.75, 0.5], 68)")
        snap(page, cdp, "proof_v12_09_deep_skylounge_vip.png")

        # ==================== GROUP G: WEST COMMENTATOR SUITE (SHOT 10) ====================
        ensure_minimap(page, True)
        js_click(page, '[data-testid="zone-nav-player_tunnel"]', frames=0)
        js_click(page, '[data-testid="zone-nav-commentator"]', frames=1)
        wait_dom(page, '[data-testid="stadium-3d-canvas"][data-zone="COMMENTATOR_BOOTH"]')
        ensure_minimap(page, False)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-32.4, 9.75, 6.2], [-28.5, 9.0, -1.5], 66)")
        snap(page, cdp, "proof_v12_10_commentator_suite.png")

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors, flush=True)
    print("PAGE ERRORS:", len(page_errors), page_errors, flush=True)
    print("WEBGL ERRORS:", len(webgl_errors), webgl_errors, flush=True)
    if console_errors or page_errors or webgl_errors:
        sys.exit(1)
    print("ALL V12 12-SHOT LIVE WEBGL PROOFS, PORTAL WALKS & UI CHECKS PASSED!", flush=True)


if __name__ == "__main__":
    main()
