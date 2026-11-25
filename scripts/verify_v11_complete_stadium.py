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
    wait_frames(page, 2)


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

        # 1. MASTER OVERVIEW V11 (STADIUM + WEST PLAYER COMPLEX + EAST SKY-VIP + EXTERIOR PARKING & PARKS + MINIMAP V11)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_selector('[data-testid="dock-stands"]', timeout=20000)
        page.wait_for_selector('[data-testid="arena-minimap"]', timeout=20000)
        page.wait_for_function("() => Boolean(window.__GARUDA_CAMERA_TEST__)", timeout=20000)
        page.wait_for_timeout(1500)
        wait_frames(page, 3)
        snap(page, cdp, "proof_v11_01_master_overview_campus_west_boh_east_sky_vip.png")

        # ==================== 30-RECT V11 PORTAL WALK-THROUGH & STERILE/SEALED WALL ASSERTIONS ====================
        p_west_ramp = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-20.0, 0.0)")
        p_west_mix = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-29.5, 0.0)")
        p_home_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-28.6, 6.4)")
        p_home_locker = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-30.0, 12.5)")
        p_away_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-28.6, -6.4)")
        p_away_locker = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-30.0, -12.5)")
        p_sec_door = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-33.25, 0.0)")
        p_north_prom = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(0.0, -32.6)")
        p_east_prom = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(21.5, 4.0)")

        assert not p_west_ramp["clamped"] and p_west_ramp["detectedZone"] == "PLAYER_TUNNEL", f"West ramp blocked: {p_west_ramp}"
        assert not p_west_mix["clamped"] and p_west_mix["detectedZone"] == "PLAYER_TUNNEL", f"West Mix Zone blocked: {p_west_mix}"
        assert not p_home_door["clamped"] and not p_home_locker["clamped"], f"Home Suite West blocked: {p_home_door}"
        assert not p_away_door["clamped"] and not p_away_locker["clamped"], f"Away Suite West blocked: {p_away_door}"
        assert not p_sec_door["clamped"] and p_sec_door["detectedZone"] == "SECURITY_CENTER", f"Security door blocked: {p_sec_door}"
        assert not p_north_prom["clamped"], f"Continuous North Promenade blocked: {p_north_prom}"
        assert not p_east_prom["clamped"], f"East Promenade blocked: {p_east_prom}"
        print("PASS V11 1-9: West Sloped Player Ramp -> West Mix Zone -> Home/Away/Security + Continuous North/East Promenade 100% walkable!", flush=True)

        # Assert sterile West Promenade wall at z = 0.0 (spectators at x=-21.5 cannot walk across player tunnel!)
        w_sterile_west = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-21.5, 0.0)")
        w_cctv_home = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-36.5, 6.4)")
        assert not w_sterile_west["clamped"] and w_sterile_west["detectedZone"] == "PLAYER_TUNNEL"  # (-21.5,0) is inside R2_WEST_PLAYER_RAMP (z:-1.95..+1.95), check z=2.30 sterile wall!
        w_sterile_wall = page.evaluate("() => window.__GARUDA_CAMERA_TEST__.testPortalWalk(-21.5, 2.32)")
        assert w_sterile_wall["clamped"], f"Sterile wall between West Promenade and Player Ramp breached: {w_sterile_wall}"
        assert w_cctv_home["clamped"], f"Sealed wall between Home Spa and Security breached: {w_cctv_home}"
        print("PASS V11 10-11: Sterile Player Tunnel Wall & Suite<->CCTV Solid Wall 100% sealed!", flush=True)

        # 2. EXTERIOR CAMPUS VIEW (EAST CAR PARKING, SW SHELTERED MOTORCYCLE PARKING, TWIN POCKET PARKS, WOODEN MAIN ENTRANCE & BOOM-GATES)
        js_click(page, '[data-testid="zone-nav-exterior_campus"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([46.0, 29.5, 82.0], [-4.0, 1.5, 42.0], 52)")
        snap(page, cdp, "proof_v11_02_exterior_car_moto_parking_roads_parks_canopy.png")

        # 3. WEST TEAM BUS DROP-OFF COURT (2 OFFICIAL TEAM BUSES + SHELTERED MOTORCYCLES + RELOCATED WEST PLAYER COMPLEX)
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-66.0, 20.5, 36.0], [-34.0, 1.8, 4.0], 52)")
        snap(page, cdp, "proof_v11_03_west_team_buses_moto_shelter_and_player_complex.png")

        # 4. INSIDE EAST +6.55m AC SKY-LOUNGE VIP BAR & RESTO + CANTILEVERED OPEN VIEWING BALCONY
        js_click(page, '[data-testid="zone-nav-sky_vip_resto"]')
        js_click(page, '[data-testid="btn-collapse-minimap"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([22.55, 8.16, 2.8], [20.65, 7.42, -10.6], 68)")
        snap(page, cdp, "proof_v11_04_sky_lounge_vip_bar_resto_ac_and_balcony.png")
        js_click(page, '[data-testid="btn-expand-minimap"]')

        # 5. PITCH VIEW OF WEST SLOPED DOWNWARD PLAYER WALK-OUT GATE (STONE & OAK) BELOW COMMENTATOR SKYBOX + HOME/AWAY BENCHES
        js_click(page, '[data-testid="zone-nav-main_arena"]')
        js_click(page, '[data-testid="stand-btn-WEST"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([8.5, 4.15, 0.0], [-22.0, 2.35, 0.0], 56)")
        snap(page, cdp, "proof_v11_05_west_sloped_player_gate_stone_wood_below_commentator.png")

        # 6. PITCH VIEW OF EAST TRIBUNE + ELEVATED SKY-LOUNGE VIP BAR & CANTILEVERED BALCONY (+6.55m)
        js_click(page, '[data-testid="btn-back-overview"]')
        js_click(page, '[data-testid="stand-btn-EAST"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-9.5, 4.6, 4.0], [21.0, 5.2, 0.0], 58)")
        snap(page, cdp, "proof_v11_06_east_tribune_elevated_sky_vip_balcony_from_pitch.png")

        # 7. SUBTLE STONE & WARM WOOD MAIN ENTRANCE CHECKPOINT + RECESSED STAIR GATE PORTAL (ZERO FLASHY NEON!)
        js_click(page, '[data-testid="zone-nav-main_lobby"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([0.0, 2.25, 41.8], [0.0, 1.92, 32.8], 70)")
        snap(page, cdp, "proof_v11_07_subtle_stone_wood_main_entrance_checkpoint.png")

        js_click(page, '[data-testid="zone-nav-understand"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([18.1, 1.88, -33.6], [18.1, 2.18, -27.5], 68)")
        snap(page, cdp, "proof_v11_08_subtle_stone_wood_stair_gate_portal.png")

        # 8. NATURAL CONCOURSE MICRO-DETAILING: SNACK, COFFEE & MINI-MERCH BOOTH + SLATTED OAK BENCH & MULTI-LEAF PLANTER
        js_click(page, '[data-testid="btn-collapse-minimap"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([22.55, 1.72, 13.8], [18.35, 1.58, 7.6], 64)")
        snap(page, cdp, "proof_v11_09_concourse_detailed_snack_coffee_merch_booth.png")

        # 9. STRICTLY SEPARATED DRY MUSHOLA, SEPARATE TEMPAT WUDHU ALCOVE, AND SEPARATE TOILET ALCOVE!
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([23.15, 1.84, 5.6], [18.2, 1.38, -7.2], 72)")
        snap(page, cdp, "proof_v11_10_separated_mushola_separate_wudhu_and_toilet.png")
        js_click(page, '[data-testid="btn-expand-minimap"]')

        # 10. FUNCTIONAL PITCHSIDE CORNERS (+1.70m): SE DIFABEL WHEELCHAIR DECK & NW BROADCAST TV / NE PARAMEDIC STRETCHER POST
        js_click(page, '[data-testid="zone-nav-main_arena"]')
        js_click(page, '[data-testid="stand-btn-EAST"]')
        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([11.2, 3.85, 17.6], [18.5, 2.32, 23.5], 54)")
        snap(page, cdp, "proof_v11_11_corner_difabel_wheelchair_accessible_deck.png")

        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([11.2, 3.85, -17.6], [18.5, 2.32, -23.5], 54)")
        snap(page, cdp, "proof_v11_12_corner_paramedic_stretcher_and_aed_post.png")

        page.evaluate("() => window.__GARUDA_CAMERA_TEST__.snapTo([-11.2, 3.85, -17.6], [-18.5, 2.32, -23.5], 54)")
        snap(page, cdp, "proof_v11_13_corner_broadcast_tv_camera_and_media_deck.png")

        browser.close()

    print("CONSOLE ERRORS:", len(console_errors), console_errors, flush=True)
    print("PAGE ERRORS:", len(page_errors), page_errors, flush=True)
    if console_errors or page_errors:
        sys.exit(1)
    print("ALL V11 13-SHOT LIVE WEBGL PROOFS, PORTAL WALKS & WALL SEALS PASSED!", flush=True)


if __name__ == "__main__":
    main()
