"""Run after npm run build with Python Playwright and Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree, which
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def verify(context, url, server):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.goto(url)
    expect(page.get_by_text("Ready offline")).to_be_visible(timeout=20000)
    page.wait_for_function("!!navigator.serviceWorker.controller")
    cdp = context.new_cdp_session(page)
    manifest = cdp.send("Page.getAppManifest")
    assert not manifest["errors"], manifest
    issues = cdp.send("Page.getInstallabilityErrors")["installabilityErrors"]
    assert not issues, issues

    # No practice chunks have been opened. Shut down the origin to prove cache coverage.
    server.shutdown()
    server.server_close()
    context.set_offline(True)
    cdp.send("Network.enable")
    cdp.send("Network.emulateNetworkConditions", dict(offline=True,latency=0,downloadThroughput=0,uploadThroughput=0))
    page.reload()
    expect(page.get_by_text("Working offline")).to_be_visible()
    page.on("dialog", lambda dialog: dialog.accept())

    def launch(route):
        page.locator(f'article a[href="#{route}"]').click()

    def home():
        page.locator('a[href="#home"]').first.click()
        expect(page.get_by_text("Working offline")).to_be_visible()

    launch("spreadsheet")
    page.locator("#cell-A1").click()
    page.keyboard.type("=SUM(12,30)")
    page.keyboard.press("Enter")
    expect(page.locator("#cell-A1")).to_have_text("42", timeout=10000)
    home()
    for route in ("word", "presentation"):
        launch(route)
        page.get_by_role("checkbox").first.check()
        page.get_by_role("button", name="Submit self-score").click()
        expect(page.get_by_text("Self-assessed score 1 / 5")).to_be_visible()
        home()

    launch("typing")
    page.clock.install()
    page.locator("#attempt").fill("The district")
    page.clock.fast_forward(601000)
    expect(page.get_by_text("Retry test")).to_be_visible()
    page.reload()
    expect(page.locator("select option")).to_have_count(3)
    for format in ("PNG", "JSON"):
        with page.expect_download() as download:
            page.get_by_text("Download " + format).click()
        assert download.value.path().stat().st_size > 100
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    dist = Path("dist").resolve()
    assert (dist / "sw.js").is_file(), "Build the app first"
    with TemporaryDirectory() as root, sync_playwright() as pw:
        # Serve from a nested path as on GitHub Pages.
        copytree(dist, Path(root) / "SkillLab")
        handler = partial(SimpleHTTPRequestHandler, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            context = pw.chromium.launch_persistent_context("", executable_path=which("chromium"))
            verify(context, f"http://127.0.0.1:{server.server_port}/SkillLab/", server)
            print("Installability and offline practice checks passed")
