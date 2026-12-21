import tempfile
import os
from playwright.sync_api import sync_playwright
import uuid

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROME"))
    for w in [1280, 390]:
        a = b.new_page(viewport={"width": w, "height": 900})
        a.set_default_timeout(5000)
        a.on("pageerror", lambda e: print(e))
        a.goto("http://127.0.0.1:8000/")
        a.wait_for_timeout(700)
        a.screenshot(path=f"{tempfile.gettempdir()}/home{w}.png")

        def click(x):
            a.get_by_text(x, exact=True).first.click()

        click("View sample report")
        a.get_by_text("Edit inputs").wait_for()
        a.wait_for_timeout(700)
        a.screenshot(path=f"{tempfile.gettempdir()}/results{w}.png")
        print(w, a.evaluate("document.body.scrollWidth"))
        with a.expect_download() as dl:
            click("PDF")
        print(dl.value.path().stat().st_size)
        click("Improve wording")
        click("Rewrite")
        click("Apply and review")
        click("Sign in")
        click("Create account")
        a.locator("[type=email]").fill(uuid.uuid4().hex + "@example.com")
        a.locator("[type=password]").fill(uuid.uuid4().hex)
        a.locator("form button").click()
        a.locator("input[type=checkbox]").check()
        a.locator("input[type=file]").set_input_files(
            {
                "name": "resume.txt",
                "mimeType": "text/plain",
                "buffer": b"Maya Doe\nSkills\nPython and SQL\nEducation\nBachelor of Science in data science",
            }
        )
        a.get_by_text("resume.txt").wait_for()
        click("Analyze resume")
        a.get_by_text("Edit inputs").wait_for()
        if w < 850:
            a.get_by_label("Menu").click()
        click("Saved reports")
        a.get_by_text("Select two reports to compare.").wait_for()
        print("ok")
