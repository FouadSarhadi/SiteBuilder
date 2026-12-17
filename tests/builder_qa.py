"""Independent unified-canvas release evidence; not an aesthetic or WCAG verdict.

Hard gates: completed catalogue scans, valid offline scripts/assets, no outbound
export requests, workspace revision safety. Overflow, accessibility and timing
findings are reported separately; confirmed overflow and axe violations now fail the gate.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlencode
from time import perf_counter
from hashlib import sha256
import base64
import json
import os
import traceback
from playwright.sync_api import sync_playwright, expect
from axe_audit import AXE, VERSION, TAGS

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "test-results" / "builder-qa"
CAT = json.loads((ROOT / "wireframes" / "catalog.json").read_text(encoding="utf-8"))
PALETTE = "product-iris"
METRICS = """() => {
 const root=document.documentElement;
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0;
 const els=[...document.querySelectorAll('body *')].filter(visible);
 const offenders=els.filter(e=>{const r=e.getBoundingClientRect();return r.left< -2||r.right>innerWidth+2});
 const describe=e=>({tag:e.tagName,id:e.id||null,text:(e.textContent||'').trim().slice(0,70),left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)});
 const controls=els.filter(e=>e.matches('button,a[href],input,select,textarea,summary')&&!e.disabled);
 return {width:innerWidth,scrollWidth:root.scrollWidth,height:root.scrollHeight,
  elements:els.length,headings:els.filter(e=>/^H[1-6]$/.test(e.tagName)).length,
  h1:els.filter(e=>e.tagName==='H1').length,images:[...document.images].length,
  brokenImages:[...document.images].filter(e=>!e.complete||!e.naturalWidth).map(e=>e.id),
  overflow:offenders.slice(0,12).map(describe),
  smallTargets:controls.filter(e=>{const r=e.getBoundingClientRect();return r.width<24||r.height<24}).slice(0,20).map(describe),
  missingFragments:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.getAttribute('href')),
  duplicateIds:[...new Set([...document.querySelectorAll('[id]')].map(e=>e.id).filter((id,i,all)=>all.indexOf(id)!==i))]};
}"""

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def axe_scan(page, name, report):
    # DevTools evaluation injects the test-only scanner without relaxing the
    # exported document's CSP or adding a production script dependency.
    page.evaluate(AXE.read_text(encoding="utf-8"))
    result = page.evaluate("""async tags=>{
        const r=await axe.run(document,{runOnly:{type:'tag',values:tags},resultTypes:['violations','incomplete','passes']});
        const pack=v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,html:n.html.slice(0,500),failureSummary:n.failureSummary}))});
        return {version:axe.version,passes:r.passes.length,violations:r.violations.map(pack),incomplete:r.incomplete.map(pack)}
    }""", TAGS)
    assert result["version"] == VERSION and result["passes"] > 0, name
    report.append({"case":name,**result})
    print("AXE", name, json.dumps({v["id"]:len(v["nodes"]) for v in result["violations"]}),flush=True)

def main():
    if not AXE.is_file():
        raise SystemExit("Install pinned axe-core as documented in tests/README.md")
    OUT.mkdir(parents=True,exist_ok=True)
    report={"schema":1,"purpose":"Independent native editor and export audit; diagnostic geometry and accessibility findings","cases":[],"pairs":[],"axe":[],"workspace":{},"errors":[]}
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            opts={"headless":True,"args":["--no-sandbox"]}
            if os.environ.get("CHROMIUM_PATH"):opts["executable_path"]=os.environ["CHROMIUM_PATH"]
            browser=p.chromium.launch(**opts)
            context=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")
            context.route("https://**",lambda r:r.abort())
            guided_context=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")
            guided=guided_context.new_page()
            guided.goto(origin+"/builder/")
            expect(guided.locator("#workflow-start")).to_be_visible()
            expect(guided.locator("#workflow-ribbon")).to_be_visible()
            guided.locator("#workflow-new-name").fill("Guided QA website")
            guided.locator("#workflow-create").click()
            expect(guided.locator("#workflow-source-step")).to_be_visible()
            guided.locator("#workflow-blank").click()
            expect(guided.locator("#workflow-start")).to_be_hidden()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","structure")
            expect(guided.locator("#project-current")).to_have_text("Guided QA website")
            guided.locator("#add-section").click()
            expect(guided.locator("#preview")).to_have_attribute("data-preview-ready","true")
            assert guided.evaluate("webPaletteScene.snapshot().root.children.length")==1
            expect(guided.locator("#inspect-appearance")).to_be_hidden()
            expect(guided.locator("#layout")).to_be_hidden()
            tiles=guided.locator('[data-choice-for="layout"]')
            expect(tiles).to_be_visible()
            row=tiles.locator('[data-choice-value="row"]')
            row.click()
            expect(row).to_have_attribute("aria-pressed","true")
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].layout.mode")=="row"
            row.hover()
            expect(guided.locator('#wp-editor-tooltip [data-demo="row"]')).to_be_visible()
            guided.keyboard.press("Escape")
            expect(guided.locator("#align")).to_be_hidden()
            guided.locator("#workflow-geometry-more").click()
            expect(guided.locator("#align")).to_be_visible()
            guided.locator("#workflow-geometry-more").click()
            guided.locator("#add-box").click()
            expect(guided.locator("#preview")).to_have_attribute("data-preview-ready","true")
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].children.length")==1
            guided.locator("#undo").click()
            expect(guided.locator("#preview")).to_have_attribute("data-preview-ready","true")
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].children.length")==0
            guided.locator('#layers [data-id="n1"]').click()
            expect(guided.locator("#layout")).to_be_hidden()
            guided.screenshot(path=str(OUT/"guided-structure.png"))
            before_stage=guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            guided.locator("#workflow-next").click()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","content")
            expect(guided.locator("#browse-components")).to_be_visible()
            expect(guided.locator("#inspect-appearance")).to_be_hidden()
            # Convert a drawn placeholder in context; identity and compatible
            # geometry stay intact, cancel/preview never edits the scene.
            guided.locator("#add-box").click()
            expect(guided.locator("#preview")).to_have_attribute("data-preview-ready","true")
            shape=guided.evaluate("webPaletteScene.snapshot().root.children[0].children[0]")
            shape_id=shape["id"]
            convert_before=guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            guided.locator("#workflow-convert").click()
            expect(guided.locator("#component-browser-title")).to_have_text("Convert selected shape")
            expect(guided.locator("#component-prepare-drag")).to_be_hidden()
            guided.locator('#component-results [data-kind="heading"]').click()
            expect(guided.locator("#component-insertion-target")).to_contain_text("Convert:")
            expect(guided.frame_locator("#component-preview-frame").locator("#"+shape_id)).to_be_visible()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==convert_before
            guided.screenshot(path=str(OUT/"guided-conversion.png"))
            guided.keyboard.press("Escape")
            expect(guided.locator("#workflow-convert")).to_be_focused()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==convert_before
            guided.locator("#workflow-convert").click()
            guided.locator('#component-results [data-kind="heading"]').click()
            guided.locator("#component-browser-insert").click()
            expect(guided.locator("#component-browser")).to_be_hidden()
            converted=guided.evaluate("webPaletteScene.snapshot().root.children[0].children[0]")
            assert converted["id"]==shape_id and converted["kind"]=="heading" and converted["layout"]==shape["layout"]
            expect(guided.locator("#content")).to_be_visible()
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==convert_before
            guided.locator('#layers [data-id="'+shape_id+'"]').click()
            guided.locator("#add-box").click()
            guided.locator('#layers [data-id="'+shape_id+'"]').click()
            nested_before=guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            guided.locator("#workflow-convert").click()
            guided.locator('#component-results [data-kind="heading"]').click()
            expect(guided.locator("#component-browser-insert")).to_be_disabled()
            expect(guided.locator("#component-insertion-target")).to_contain_text("children")
            guided.keyboard.press("Escape")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==nested_before
            guided.locator("#undo").click()
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            report["workspace"]["guidedShapeConversion"]=True
            guided.locator('#workflow-ribbon [data-stage="design"]').click()
            expect(guided.locator("#inspect-appearance")).to_have_attribute("aria-selected","true")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('#layers [data-id="n1"]').click()
            expect(guided.locator("#workflow-project-design")).to_be_visible()
            expect(guided.locator("#radius")).to_be_hidden()
            guided.locator('[data-design-choice="materials"]').click()
            expect(guided.locator("#radius")).to_be_visible()
            expect(guided.locator("#fill")).to_be_hidden()
            guided.locator("#workflow-project-design").click()
            expect(guided.locator("#project-palette")).to_be_visible()
            expect(guided.locator("#project-font-file")).to_be_hidden()
            expect(guided.locator("#custom-palette-name")).to_be_hidden()
            guided.locator("#workflow-custom-more").click()
            expect(guided.locator("#custom-palette-name")).to_be_visible()
            guided.locator("#workflow-custom-more").click()
            guided.locator('[data-palette-for="project-palette"] .workflow-palette-toggle').click()
            search=guided.locator('[data-palette-for="project-palette"] input[type=search]')
            search.fill("iris")
            option=guided.locator('[data-palette-for="project-palette"] [data-palette-id="product-iris"]')
            expect(option).to_be_visible()
            option.click()
            expect(guided.locator("#project-palette")).to_have_value("product-iris")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.screenshot(path=str(OUT/"guided-design-palette.png"))
            guided.locator("#apply-project-palette").click()
            assert guided.evaluate("webPaletteScene.snapshot().design.palette")=="product-iris"
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('[data-design-choice="fonts"]').click()
            expect(guided.locator("#project-font-file")).to_be_visible()
            expect(guided.locator("#project-palette")).to_be_hidden()
            guided.locator('[data-design-choice="identity"]').click()
            expect(guided.locator("#brand-first")).to_be_visible()
            report["workspace"]["guidedDesignCategories"]=True
            guided.locator('[data-design-choice="fonts"]').click()
            guided.locator("#workflow-preview-project-font-heading").click()
            expect(guided.locator("#workflow-specimen")).to_be_visible()
            guided.locator('#workflow-specimen-choices [data-specimen-value="serif"]').click()
            expect(guided.frame_locator("#workflow-specimen-frame").locator("#n1")).to_contain_text("Design with clarity")
            expect(guided.frame_locator("#workflow-specimen-frame").locator("#n1")).to_have_css("font-family","Georgia, serif")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.screenshot(path=str(OUT/"guided-font-specimen.png"))
            guided.locator("#workflow-specimen-apply").click()
            expect(guided.locator("#workflow-specimen")).to_be_hidden()
            assert guided.evaluate("webPaletteScene.snapshot().typography.heading")=="serif"
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('#layers [data-id="n1"]').click()
            guided.locator('[data-design-choice="materials"]').click()
            guided.locator("#workflow-preview-library-recipe").click()
            expect(guided.locator("#workflow-specimen")).to_be_visible()
            guided.locator('#workflow-specimen-choices [data-specimen-value="glass"]').click()
            expect(guided.frame_locator("#workflow-specimen-frame").locator("#n1")).to_be_visible()
            expect(guided.locator("#workflow-specimen-apply")).to_be_enabled()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.screenshot(path=str(OUT/"guided-material-specimen.png"))
            guided.keyboard.press("Escape")
            expect(guided.locator("#workflow-specimen")).to_be_hidden()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#workflow-preview-library-recipe").click()
            guided.locator('#workflow-specimen-choices [data-specimen-value="glass"]').click()
            guided.locator("#workflow-specimen-apply").click()
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].style.material.id")=="glass"
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            report["workspace"]["guidedAppearanceSpecimens"]=True
            # Responsive width and editing scope are independent, with mobile
            # edits using the existing scene override and undo pipeline.
            guided.locator('#workflow-ribbon [data-stage="responsive"]').click()
            expect(guided.locator("#inspect-layout")).to_have_attribute("aria-selected","true")
            expect(guided.locator("#inspect-appearance")).to_be_hidden()
            expect(guided.locator("#workflow-responsive")).to_be_visible()
            guided.locator('[data-responsive-width="390"]').click()
            expect(guided.locator("#viewport")).to_have_value("390")
            expect(guided.locator("#workflow-responsive-status")).to_have_attribute("data-mismatch","true")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('[data-responsive-scope="mobile"]').click()
            expect(guided.locator("#workflow-responsive-status")).to_have_attribute("data-mismatch","false")
            expect(guided.locator("#mobile-inherit")).to_be_disabled()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#gap").fill("31")
            guided.locator("#gap").press("Tab")
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].layout.mobile.gap")==31
            expect(guided.locator("#mobile-inherit")).to_be_enabled()
            guided.screenshot(path=str(OUT/"guided-responsive.png"))
            guided.locator("#mobile-inherit").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#undo").click()
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].layout.mobile.gap")==31
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('[data-responsive-scope="base"]').click()
            guided.locator('[data-responsive-width="1440"]').click()
            expect(guided.locator("#workflow-responsive-status")).to_have_attribute("data-mismatch","false")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator('[data-responsive-width="fit"]').click()
            report["workspace"]["guidedResponsiveScope"]=True
            guided.locator('#workflow-ribbon [data-stage="content"]').click()
            guided.locator('#layers [data-id="n1"]').click()
            guided.locator("#component-kind").select_option("link")
            guided.locator("#add-component").click()
            link_id=guided.evaluate("webPaletteScene.snapshot().root.children[0].children[0].id")
            guided.locator('#workflow-ribbon [data-stage="interactions"]').click()
            expect(guided.locator("#inspect-behavior")).to_have_attribute("aria-selected","true")
            expect(guided.locator("#inspect-appearance")).to_be_hidden()
            link_before=guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            guided.locator("#workflow-link-target").select_option("#n1")
            assert guided.evaluate("webPaletteScene.snapshot().root.children[0].children[0].href")=="#n1"
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==link_before
            guided.locator("#href").fill("#missing")
            guided.locator("#href").press("Tab")
            guided.locator("#workflow-semantic-summary").click()
            finding=guided.locator('[data-finding-id="'+link_id+'"][data-finding-tab="behavior"]')
            expect(finding).to_contain_text("missing destination")
            guided.locator("#workflow-page-semantics").click()
            expect(guided.locator("#page-description")).to_be_visible()
            finding.click()
            expect(guided.locator("#href")).to_have_value("#missing")
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==link_before
            expect(finding).to_have_count(0)
            guided.locator("#workflow-semantic-summary").click()
            guided.screenshot(path=str(OUT/"guided-interactions.png"))
            guided.locator("#workflow-test-behavior").click()
            expect(guided.locator("#editor-view-label")).to_have_text("Preview mode")
            expect(guided.frame_locator("#preview").locator("#"+link_id)).to_have_attribute("href","#page")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==link_before
            guided.locator("#workflow-test-behavior").click()
            expect(guided.locator("#editor-view-label")).to_have_text("Build mode")
            guided.locator("#undo").click()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            report["workspace"]["guidedInteractionReview"]=True
            guided.locator('#workflow-ribbon [data-stage="review"]').click()
            expect(guided.locator("#workflow-review")).to_be_visible()
            expect(guided.locator("#inspect-html")).to_have_attribute("aria-selected","true")
            expect(guided.locator("#workflow-review-summary")).to_contain_text("1 object")
            guided.locator('[data-responsive-width="390"]').click()
            expect(guided.locator("#viewport")).to_have_value("390")
            guided.locator("#workflow-review-play").click()
            expect(guided.locator("#editor-view-label")).to_have_text("Preview mode")
            guided.locator("#workflow-review-code").click()
            expect(guided.locator("#code-panel")).to_be_visible()
            expect(guided.locator("#workflow-review-code")).to_have_attribute("aria-pressed","true")
            expect(guided.locator('[data-responsive-width="390"]')).to_be_disabled()
            source=guided.locator("#code-source").input_value()
            assert "<!doctype html>" in source.lower()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            with guided.expect_download() as html_download:
                guided.locator("#workflow-review-html-export").click()
            html_file=html_download.value
            assert html_file.suggested_filename=="scene.html"
            assert html_file.path().read_text(encoding="utf-8")==source
            with guided.expect_download() as scene_download:
                guided.locator("#workflow-review-scene-export").click()
            assert json.loads(scene_download.value.path().read_text(encoding="utf-8"))==json.loads(before_stage)
            guided.locator("#workflow-review-build").click()
            expect(guided.locator("#editor-view-label")).to_have_text("Build mode")
            expect(guided.locator("#workflow-review-project-export")).to_be_enabled()
            with guided.expect_download() as project_download:
                guided.locator("#workflow-review-project-export").click()
            assert project_download.value.suggested_filename=="project.native.webpalette.json"
            guided.locator('[data-responsive-width="fit"]').click()
            guided.screenshot(path=str(OUT/"guided-review.png"))
            guided.locator("#workflow-review-findings").click()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","interactions")
            assert guided.locator("#workflow-semantic-review").evaluate("(el)=>el.open")
            guided.locator('#workflow-ribbon [data-stage="review"]').click()
            guided.locator("#workflow-review-concepts").click()
            expect(guided.locator("#concept-name")).to_be_focused()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            report["workspace"]["guidedReviewExports"]=True
            guided.locator("#workflow-stage-guide").click()
            expect(guided.locator("#guide-title")).to_have_text("Review guide")
            expect(guided.locator("#guide-progress")).to_have_text("Step 1 of 3")
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","review")
            guided.locator("#guide-next").click()
            expect(guided.locator("#guide-progress")).to_have_text("Step 2 of 3")
            guided.screenshot(path=str(OUT/"guided-stage-tour.png"))
            guided.locator("#guide-close").click()
            expect(guided.locator("#workflow-stage-guide")).to_be_focused()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#workflow-file").click()
            expect(guided.locator("#workflow-start")).to_be_visible()
            guided.locator("#workflow-resume").click()
            expect(guided.locator("#workflow-start")).to_be_hidden()
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","review")
            expect(guided.locator("#header-save-state")).to_have_attribute("data-state","saved")
            guided.reload()
            expect(guided.locator("#workflow-start")).to_be_visible()
            expect(guided.locator("#workflow-current-detail")).to_contain_text("Last stage: Review")
            guided.locator("#workflow-resume").click()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","review")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#workflow-file").click()
            guided.locator("#workflow-import-project").set_input_files(str(project_download.value.path()))
            expect(guided.locator("#workflow-start")).to_be_hidden()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","structure")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            guided.locator("#workflow-file").click()
            guided.locator("#workflow-existing").select_option(label="Guided QA website")
            expect(guided.locator("#workflow-selected-detail")).to_contain_text("Last stage: Review")
            guided.locator("#workflow-open").click()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","review")
            expect(guided.locator("#project-current")).to_have_text("Guided QA website")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            report["workspace"]["guidedOnboardingResume"]=True
            # Cross-workspace migration must use the same saved project and
            # canonical compiler, not a clone or a parallel storage namespace.
            guided.locator("#workflow-review-concepts").click()
            guided.locator("#concept-name").fill("Cross-workspace concept")
            guided.locator("#concept-save").click()
            expect(guided.locator("#concept-select option",has_text="Cross-workspace concept")).to_have_count(1)
            expect(guided.locator("#header-save-state")).to_have_attribute("data-state","saved")
            cross_html=guided.evaluate("WPScene.render(webPaletteScene.snapshot())")
            guided.locator("#workflow-file").click()
            guided.locator("#workflow-classic-link").click()
            expect(guided).to_have_url(origin+"/builder/?workflow=classic")
            expect(guided.locator("html")).to_have_attribute("data-builder-ready","true")
            expect(guided.locator("#workflow-ribbon")).to_be_hidden()
            expect(guided.locator("#project-current")).to_have_text("Guided QA website")
            expect(guided.locator("#concept-select option",has_text="Cross-workspace concept")).to_have_count(1)
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_stage
            assert guided.evaluate("WPScene.render(webPaletteScene.snapshot())")==cross_html
            guided.locator("#add-section").click()
            expect(guided.locator("#header-save-state")).to_have_attribute("data-state","saved")
            cross_edited=guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            assert cross_edited!=before_stage
            guided.locator("#guided-workspace-link").click()
            expect(guided.locator("#workflow-start")).to_be_visible()
            guided.locator("#workflow-resume").click()
            expect(guided.locator("body")).to_have_attribute("data-workflow-stage","review")
            assert guided.evaluate("JSON.stringify(webPaletteScene.snapshot())")==cross_edited
            expect(guided.locator("#concept-select option",has_text="Cross-workspace concept")).to_have_count(1)
            report["workspace"]["guidedClassicRoundTrip"]=True
            report["workspace"]["guidedDefaultRoute"]=True
            guided_context.close()
            report["workspace"]["guidedWorkflowSlice"]=True
            # Independent guided matrix: actual editable templates in English and
            # Persian, three outer widths, all stages, real stage guides. No
            # changes to the scene are expected from switching views or tours.
            report["guidedMatrix"]=[]
            report["guidedAxe"]=[]
            for locale in ("en","fa"):
                ctx=browser.new_context(viewport={"width":1440,"height":900},reduced_motion="reduce")
                ctx.route("https://**",lambda r:r.abort())
                page=ctx.new_page()
                page_errors=[]
                page.on("pageerror",lambda e:page_errors.append(str(e)))
                page.goto(origin+"/builder/?workflow=guided")
                expect(page.locator("#workflow-start")).to_be_visible()
                page.locator("#workflow-new-name").fill("Guided matrix "+locale)
                page.locator("#workflow-create").click()
                expect(page.locator("#workflow-source-step")).to_be_visible()
                page.locator("#workflow-template").click()
                expect(page.locator("#template-gallery")).to_be_visible()
                page.locator("#gallery-language").select_option(locale)
                page.locator("[data-preset=baseline]").click()
                page.once("dialog",lambda d:d.accept())
                page.locator("#gallery-apply").click()
                expect(page.locator("#template-gallery")).to_be_hidden()
                expect(page.locator("#preview")).to_have_attribute("data-preview-ready","true")
                expect(page.frame_locator("#preview").locator("html")).to_have_attribute("dir","rtl" if locale=="fa" else "ltr")
                snapshot=page.evaluate("JSON.stringify(webPaletteScene.snapshot())")
                for width in (1440,768,390,320):
                    page.set_viewport_size({"width":width,"height":900})
                    for stage,tab in (("structure","layout"),("content","type"),("design","appearance"),("responsive","layout"),("interactions","behavior"),("review","html")):
                        name=f"guided-{locale}-{width}-{stage}"
                        page.locator(f'#workflow-ribbon [data-stage="{stage}"]').click()
                        expect(page.locator("body")).to_have_attribute("data-workflow-stage",stage)
                        expect(page.locator("#inspect-"+tab)).to_have_attribute("aria-selected","true")
                        assert page.evaluate("JSON.stringify(webPaletteScene.snapshot())")==snapshot,name
                        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"),name+" outer overflow"
                        geometry=page.evaluate(METRICS)
                        report["guidedMatrix"].append({"case":name,"locale":locale,"width":width,"stage":stage,"geometry":geometry})
                        if width in (1440,390,320):
                            page.screenshot(path=str(OUT/(name+".png")))
                        # Include mobile and RTL templates in the guided axe gate.
                        if width in (1440,390):
                            axe_scan(page,name,report["guidedAxe"])
                        if stage=="interactions":
                            assert page.locator("#workflow-semantic-summary").bounding_box()["height"]>=24,name
                        if width in (390,320):
                            if stage=="review":
                                expect(page.locator("#workflow-review-more")).to_have_attribute("aria-expanded","false")
                                expect(page.locator("#workflow-review-html-export")).to_be_hidden()
                                page.locator("#workflow-review-more").click()
                                expect(page.locator("#workflow-review-html-export")).to_be_visible()
                                page.locator("#workflow-review-more").click()
                            page.locator("#workflow-stage-guide").click()
                            expect(page.locator("#guide-dialog")).to_be_visible()
                            expect(page.locator("body")).to_have_attribute("data-workflow-stage",stage)
                            if stage=="review":
                                page.locator("#guide-next").click()
                                expect(page.locator("#workflow-review-more")).to_have_attribute("aria-expanded","true")
                                expect(page.locator("#workflow-review-scene-export")).to_be_visible()
                            page.keyboard.press("Escape")
                            expect(page.locator("#guide-dialog")).to_be_hidden()
                            expect(page.locator("#workflow-stage-guide")).to_be_focused()
                            assert page.evaluate("JSON.stringify(webPaletteScene.snapshot())")==snapshot,name+" guide changed scene"
                assert not page_errors,page_errors
                ctx.close()
            assert len(report["guidedMatrix"])==48 and len(report["guidedAxe"])==24
            assert not any(a["violations"] for a in report["guidedAxe"]), "Guided workspace accessibility violations; inspect report.json"
            report["workspace"]["guidedStageMatrix"]=True
            editor=context.new_page()
            editor_errors=[]
            editor.on("pageerror",lambda e:editor_errors.append(str(e)))
            started=perf_counter()
            editor.goto(origin+"/builder/?workflow=classic")
            expect(editor.locator("html")).to_have_attribute("data-builder-ready","true")
            report["editorReadyMs"]=round((perf_counter()-started)*1000)
            expect(editor.locator("#header-save-state")).to_have_attribute("data-state","saved")
            expect(editor.locator("#editor-view-label")).to_have_text("Build mode")
            chrome_scene=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            editor.locator("#mode").click()
            expect(editor.locator("#editor-view-label")).to_have_text("Preview mode")
            editor.locator("#code-view").click()
            expect(editor.locator("#editor-view-label")).to_have_text("Code mode")
            editor.locator("#code-view").click()
            expect(editor.locator("#editor-view-label")).to_have_text("Build mode")
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==chrome_scene
            report["workspace"]["commandHierarchy"]=True
            expect(editor.locator("#canvas-start")).to_be_visible()
            before_gallery=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            editor.locator("#start-draw").click()
            expect(editor.locator("#tool-section")).to_have_attribute("aria-pressed","true")
            editor.locator("#tool-select").click()
            editor.locator("#start-template").click()
            expect(editor.locator("#template-gallery")).to_be_visible()
            editor.locator("[data-preset=cinematic]").click()
            editor.locator("#gallery-language").select_option("fa")
            editor.locator("#gallery-width").select_option("390")
            expect(editor.frame_locator("#gallery-frame").locator("html")).to_have_attribute("dir","rtl")
            assert editor.locator("#gallery-frame").bounding_box()["width"]==390
            editor.keyboard.press("Escape")
            expect(editor.locator("#start-template")).to_be_focused()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            editor.locator("#browse-templates").click()
            editor.locator("[data-preset=graphic]").click()
            editor.once("dialog",lambda d:d.dismiss())
            editor.locator("#gallery-apply").click()
            expect(editor.locator("#template-gallery")).to_be_visible()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            editor.locator("#gallery-close").click()
            report["workspace"]["templateGalleryCancel"]=True
            # Component discovery uses the same scene command and has no side effects
            # until insertion. The native specimen is a separate sandboxed document.
            editor.locator("#start-component").click()
            expect(editor.locator("#component-browser")).to_be_visible()
            expect(editor.locator("#component-results button")).to_have_count(16)
            editor.locator("#component-category").select_option("interactive")
            expect(editor.locator("#component-results button")).to_have_count(4)
            editor.locator("#component-search").fill("carousel")
            expect(editor.locator("#component-results button")).to_have_count(1)
            expect(editor.locator("#component-preview-title")).to_have_text("Carousel")
            expect(editor.locator("#component-insertion-target")).to_contain_text("Insert into:")
            editor.screenshot(path=str(OUT/"editor-component-browser.png"))
            editor.locator("#component-search").fill("no matching item")
            expect(editor.locator("#component-results button")).to_have_count(0)
            expect(editor.locator("#component-browser-insert")).to_be_disabled()
            editor.keyboard.press("Escape")
            expect(editor.locator("#component-browser")).to_be_hidden()
            expect(editor.locator("#start-component")).to_be_focused()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            editor.locator("#start-component").click()
            editor.locator("#component-search").fill("heading")
            editor.locator("#component-results [data-kind=heading]").click()
            expect(editor.frame_locator("#component-preview-frame").locator("h1,h2,h3,h4,h5,h6")).to_have_count(1)
            editor.locator("#component-browser-insert").click()
            expect(editor.locator("#component-browser")).to_be_hidden()
            assert editor.evaluate("webPaletteScene.snapshot().root.children[0].kind")=="heading"
            expect(editor.locator("#canvas-start")).to_be_hidden()
            editor.locator("#browse-components").click()
            expect(editor.locator("#component-browser-insert")).to_be_disabled()
            expect(editor.locator("#component-insertion-target")).to_contain_text("Select a content container")
            editor.locator("#component-browser-close").click()
            editor.locator("#undo").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            expect(editor.locator("#canvas-start")).to_be_visible()
            report["workspace"]["componentBrowser"]=True
            # Context specimen compiles an unsaved insertion. Dragging uses the
            # selected library kind and hit-tests the actual canvas document.
            editor.locator("#start-component").click()
            editor.locator("#component-search").fill("heading")
            editor.locator("#component-results [data-kind=heading]").click()
            expect(editor.locator("#component-context-note")).to_contain_text("unsaved insertion")
            editor.locator("#component-preview-context").select_option("default")
            expect(editor.locator("#component-context-note")).to_contain_text("Default specimen")
            editor.locator("#component-preview-context").select_option("destination")
            editor.locator("#component-prepare-drag").click()
            expect(editor.locator("#component-drag-grip")).to_be_focused()
            expect(editor.locator("#component-drag-grip")).to_have_text("Drag: Heading")
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            grip=editor.locator("#component-drag-grip")
            grip.scroll_into_view_if_needed()
            source=grip.bounding_box()
            page=editor.frame_locator("#preview").locator("#page").bounding_box()
            assert page and page["height"]>10
            editor.mouse.move(source["x"]+source["width"]/2,source["y"]+source["height"]/2)
            editor.mouse.down()
            editor.mouse.move(page["x"]+min(page["width"]/2,100),page["y"]+min(page["height"]/2,100),steps=12)
            expect(editor.locator(".component-drop-marker")).to_be_visible()
            editor.mouse.up()
            expect(editor.locator(".component-drop-marker")).to_have_count(0)
            assert editor.evaluate("webPaletteScene.snapshot().root.children[0].kind")=="heading"
            editor.locator("#undo").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            report["workspace"]["componentContextAndDrag"]=True
            # Explicit free placement keeps the normal flow path unchanged and
            # uses document coordinates at non-default magnification.
            editor.locator("#component-placement").select_option("free")
            editor.locator("#viewport").select_option("390")
            editor.locator("#canvas-zoom").select_option("125")
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            grip.scroll_into_view_if_needed()
            source=grip.bounding_box()
            # Playwright's nested-frame bounding_box is not a physical
            # viewport coordinate under outer CSS zoom. Derive the actual
            # pointer destination from the iframe's rendered rectangle.
            destination=editor.evaluate("""()=>{
                const f=document.getElementById('preview'),d=f.contentDocument;
                const p=d.getElementById('page'),r=f.getBoundingClientRect(),b=p.getBoundingClientRect();
                const sx=r.width/f.offsetWidth,sy=r.height/f.offsetHeight;
                const x=r.left+(b.left+p.clientLeft+40)*sx;
                const y=r.top+(b.top+p.clientTop+10)*sy;
                return {x,y,sx,sy,outerHit:document.elementFromPoint(x,y)?.id,
                    innerHit:d.elementFromPoint((x-r.left)/sx,(y-r.top)/sy)?.id};
            }""")
            assert abs(destination["sx"]-1.25)<.02,destination
            assert abs(destination["sy"]-1.25)<.02,destination
            assert destination["outerHit"]=="preview",destination
            assert destination["innerHit"]=="page",destination
            editor.mouse.move(source["x"]+source["width"]/2,source["y"]+source["height"]/2)
            editor.mouse.down()
            editor.mouse.move(destination["x"],destination["y"],steps=12)
            expect(editor.locator(".component-drop-marker")).to_be_visible()
            expect(editor.locator(".component-drop-marker")).to_contain_text("Free")
            editor.mouse.up()
            placed=editor.evaluate("webPaletteScene.snapshot().root.children[0]")
            assert placed["kind"]=="heading"
            assert abs(placed["layout"]["position"]["x"]-40)<=2,placed["layout"]
            assert abs(placed["layout"]["position"]["y"]-10)<=2,placed["layout"]
            assert placed["layout"]["width"]==240
            # Precision steps use document pixels and preserve the default
            # keyboard behavior. Use a desktop viewport for the base scope.
            editor.locator("#canvas-zoom").select_option("100")
            editor.locator("#viewport").select_option("fit")
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            editor.locator("#nudge-step").select_option("1")
            layer=editor.locator('#layers [data-id="'+placed["id"]+'"]')
            layer.press("ArrowRight")
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            assert editor.evaluate("webPaletteScene.snapshot().root.children[0].layout.position.x")==placed["layout"]["position"]["x"]+1
            layer.press("Shift+ArrowDown")
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            assert editor.evaluate("webPaletteScene.snapshot().root.children[0].layout.position.y")==placed["layout"]["position"]["y"]+3
            editor.locator("#nudge-step").select_option("8")
            editor.locator("#undo").click()
            editor.locator("#undo").click()
            assert editor.evaluate("webPaletteScene.snapshot().root.children[0].layout.position")==placed["layout"]["position"]
            report["workspace"]["precisionNudge"]=True
            editor.locator("#undo").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            editor.locator("#component-placement").select_option("flow")
            editor.locator("#canvas-zoom").select_option("100")
            editor.locator("#viewport").select_option("fit")
            report["workspace"]["freeComponentPlacement"]=True
            # An outside-canvas release must not insert a component, even
            # when free placement is selected.
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            editor.locator("#component-placement").select_option("free")
            grip.scroll_into_view_if_needed()
            source=grip.bounding_box()
            outside=editor.locator("#component-placement").bounding_box()
            editor.mouse.move(source["x"]+source["width"]/2,source["y"]+source["height"]/2)
            editor.mouse.down()
            editor.mouse.move(outside["x"]+outside["width"]/2,outside["y"]+outside["height"]/2,steps=12)
            expect(editor.locator(".component-drop-marker")).to_be_hidden()
            editor.mouse.up()
            expect(editor.locator(".component-drop-marker")).to_have_count(0)
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_gallery
            editor.locator("#component-placement").select_option("flow")
            report["workspace"]["invalidFreeDropCanceled"]=True
            # Exercise the successful gallery route as well as cancellation.
            editor.locator("#browse-templates").click()
            editor.locator("[data-preset=centered]").click()
            editor.locator("#gallery-language").select_option("fa")
            editor.screenshot(path=str(OUT/"editor-template-gallery.png"))
            editor.once("dialog",lambda d:d.accept())
            editor.locator("#gallery-apply").click()
            expect(editor.locator("#template-gallery")).to_be_hidden()
            assert editor.evaluate("webPaletteScene.snapshot().locale")=="fa"
            expect(editor.locator("#canvas-start")).to_be_hidden()
            editor.once("dialog",lambda d:d.accept())
            editor.locator("#blank").click()
            expect(editor.locator("#canvas-start")).to_be_visible()
            report["workspace"]["templateGalleryApply"]=True
            editor.screenshot(path=str(OUT/"editor-blank-desktop.png"))
            axe_scan(editor,"editor-blank-desktop",report["axe"])
            # Library help is explicit, keyboard reachable and non-mutating.
            initial_scene=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            for section,title in (("project-workspace","Projects and concepts"),("template-picker","Composition templates"),("legacy-migration","Legacy conversion"),("component-library","Independent saved components"),("linked-components","Linked components")):
                editor.locator("#"+section+" summary").click()
                help_button=editor.locator("#"+section).get_by_role("button",name="Help: "+title,exact=True)
                help_button.click()
                expect(editor.locator("#control-help-dialog")).to_be_visible()
                expect(editor.locator("#control-help-title")).to_have_text(title)
                editor.keyboard.press("Escape")
                expect(help_button).to_be_focused()
                editor.locator("#"+section+" summary").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==initial_scene
            editor.locator("#template-picker summary").click()
            template_help=editor.locator("#template-variants .field-help").first
            template_help.click()
            expect(editor.locator("#control-help-body")).to_contain_text("native editable variant")
            editor.locator("#control-help-close").click()
            expect(template_help).to_be_focused()
            expect(editor.locator("#template-preset")).to_have_attribute("title","Select one of five full composition combinations, or customize sections individually.")
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==initial_scene
            report["workspace"]["libraryHelp"]=True
            # The advanced picker is now open; restore EN via its real UI.
            editor.locator("#template-language").select_option("en")
            expect(editor.locator("#template-language")).to_have_value("en")
            editor.locator("#template-preset").select_option("editorial")
            editor.once("dialog",lambda d:d.accept())
            started=perf_counter()
            editor.locator("#template-load").click()
            expect(editor.locator("#preview")).to_have_attribute("data-preview-ready","true")
            expect(editor.locator("#workspace-status")).to_have_attribute("data-state","saved")
            report["editorTemplateAndSaveMs"]=round((perf_counter()-started)*1000)
            expect(editor.locator("#canvas-start")).to_be_hidden()
            assert editor.evaluate("webPaletteScene.snapshot().locale")=="en"
            editor.screenshot(path=str(OUT/"editor-template-desktop.png"))
            axe_scan(editor,"editor-template-desktop",report["axe"])
            before_tour=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            editor.locator("#guide").click()
            expect(editor.locator("#guide-dialog")).to_be_visible()
            axe_scan(editor,"editor-guide",report["axe"])
            for i in range(10):
                expect(editor.locator("#guide-progress")).to_have_text(f"Step {i+1} of 10")
                expect(editor.locator("#guide-spotlight")).to_be_visible()
                spot=editor.locator("#guide-spotlight").bounding_box()
                card=editor.locator("#guide-card").bounding_box()
                assert spot and card and spot["width"]>0 and spot["height"]>0
                assert card["x"]>=0 and card["y"]>=0 and card["x"]+card["width"]<=1441
                assert editor.evaluate("document.querySelector('#guide-dialog').matches(':modal')")
                if i==1: editor.screenshot(path=str(OUT/"editor-guide-spotlight.png"))
                editor.locator("#guide-next").click()
            expect(editor.locator("#guide-dialog")).to_be_hidden()
            expect(editor.locator("#guide")).to_be_focused()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_tour
            editor.locator("#guide").click()
            editor.keyboard.press("Escape")
            expect(editor.locator("#guide")).to_be_focused()
            # Tooltips cover the live editor chrome, including dynamic inspector
            # and library actions. No tooltip is emitted into standalone HTML.
            missing=editor.evaluate("""()=>[...document.querySelectorAll('button,a[href],select,input:not([type=hidden]),textarea,summary,[role=separator],label.import')].filter(e=>!e.dataset.wpTooltip).map(e=>e.id||e.textContent.trim().slice(0,50))""")
            assert not missing,missing
            editor.locator("#browse-templates").hover()
            expect(editor.locator("#wp-editor-tooltip")).to_contain_text("five native compositions")
            editor.keyboard.press("Escape")
            expect(editor.locator("#wp-editor-tooltip")).to_have_count(0)
            report["workspace"]["spotlightGuide"]=True
            report["workspace"]["tooltipCoverage"]=True
            editor.set_viewport_size({"width":390,"height":844})
            editor.evaluate("window.scrollTo(0,0)")
            expect(editor.locator("#mobile-more-commands")).to_be_visible()
            expect(editor.locator("#mobile-more-tools")).to_be_visible()
            expect(editor.locator("#backup")).to_be_hidden()
            expect(editor.locator("#component-drag-grip")).to_be_hidden()
            before_compact=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            top=editor.locator("#viewport-stage").evaluate("e=>e.getBoundingClientRect().top+window.scrollY")
            assert top<=520,top
            report["workspace"]["compactMobileCanvasTop"]=round(top)
            editor.locator("#mobile-more-commands").click()
            expect(editor.locator("#backup")).to_be_visible()
            expect(editor.locator("#mobile-more-commands")).to_have_attribute("aria-expanded","true")
            editor.locator("#mobile-more-commands").click()
            editor.locator("#mobile-more-tools").click()
            expect(editor.locator("#component-drag-grip")).to_be_visible()
            expect(editor.locator("#nudge-step")).to_be_visible()
            editor.locator("#mobile-more-tools").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_compact
            editor.evaluate("window.scrollTo(0,0)")
            editor.screenshot(path=str(OUT/"editor-template-mobile.png"))
            report["editorMobileGeometry"]=editor.evaluate(METRICS)
            axe_scan(editor,"editor-template-mobile",report["axe"])
            editor.locator("#mobile-more-commands").click()
            editor.locator("#guide").click()
            expect(editor.locator("#guide-spotlight")).to_have_attribute("data-target","browse-templates")
            editor.locator("#guide-next").click()
            expect(editor.locator("#guide-spotlight")).to_have_attribute("data-target","tool-box")
            editor.screenshot(path=str(OUT/"editor-guide-mobile.png"))
            editor.keyboard.press("Escape")
            expect(editor.locator("#guide")).to_be_focused()
            editor.locator("#mobile-more-commands").click()
            if editor.locator("#mobile-more-tools").get_attribute("aria-expanded")=="true": editor.locator("#mobile-more-tools").click()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_compact
            # Stacked panels must be reachable and return to the canvas without
            # editing the scene, even after the operator hides either panel.
            before_navigation=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            for side,panel,target in (("layers","left","layer-search"),("properties","right","property-search")):
                editor.locator("#toggle-"+panel).click()
                expect(editor.locator("#workspace-"+panel)).to_be_hidden()
                editor.locator("#mobile-open-"+side).click()
                expect(editor.locator("#workspace-"+panel)).to_be_visible()
                expect(editor.locator("#"+target)).to_be_focused()
                expect(editor.locator("#"+target)).to_be_in_viewport()
                editor.locator("#mobile-back-"+side).click()
                expect(editor.locator("#mobile-open-"+side)).to_be_focused()
                expect(editor.locator("#mobile-open-"+side)).to_be_in_viewport()
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_navigation
            report["workspace"]["mobilePanelNavigation"]=True
            editor.set_viewport_size({"width":1440,"height":900})
            expect(editor.locator("#mobile-open-layers")).to_be_hidden()
            expect(editor.locator("#mobile-open-properties")).to_be_hidden()
            # Docked desktop panel sizes affect chrome only, not the fixed preview.
            editor.locator("#viewport").select_option("390")
            before_split=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            left=editor.locator("#resize-left")
            right=editor.locator("#resize-right")
            expect(left).to_be_visible()
            expect(right).to_be_visible()
            left.focus()
            left.press("Shift+ArrowRight")
            expect(left).to_have_attribute("aria-valuenow","262")
            assert round(editor.locator("#workspace-left").bounding_box()["width"])==262
            right.focus()
            right.press("Shift+ArrowLeft")
            expect(right).to_have_attribute("aria-valuenow","292")
            assert round(editor.locator("#workspace-right").bounding_box()["width"])==292
            box=right.bounding_box()
            editor.mouse.move(box["x"]+box["width"]/2,box["y"]+100)
            editor.mouse.down()
            editor.mouse.move(box["x"]+box["width"]/2-40,box["y"]+100,steps=4)
            editor.mouse.up()
            expect(right).to_have_attribute("aria-valuenow","332")
            right.press("End")
            expect(right).to_have_attribute("aria-valuenow","480")
            right.dblclick()
            expect(right).to_have_attribute("aria-valuenow","260")
            editor.locator("#toggle-left").click()
            expect(left).to_be_hidden()
            editor.locator("#toggle-left").click()
            expect(left).to_have_attribute("aria-valuenow","262")
            left.dblclick()
            expect(left).to_have_attribute("aria-valuenow","230")
            assert editor.frame_locator("#preview").locator("html").evaluate("e=>e.ownerDocument.defaultView.innerWidth")==390
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_split
            editor.set_viewport_size({"width":390,"height":844})
            expect(left).to_be_hidden()
            expect(right).to_be_hidden()
            editor.set_viewport_size({"width":1440,"height":900})
            editor.locator("#viewport").select_option("fit")
            report["workspace"]["desktopPanelResize"]=True
            # Persist chrome preferences separately from the project. Undocking
            # uses the same inspector DOM and preserves the fixed document width.
            editor.locator("#viewport").select_option("390")
            before_dock=editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")
            right.press("Shift+ArrowLeft")
            editor.locator("#toggle-inspector-dock").click()
            expect(editor.locator("main")).to_have_attribute("data-inspector","floating")
            expect(right).to_be_hidden()
            move=editor.locator("#move-inspector")
            expect(move).to_be_visible()
            pane=editor.locator("#workspace-right")
            start=pane.bounding_box()
            move.press("Shift+ArrowLeft")
            assert round(pane.bounding_box()["x"])==round(start["x"])-32
            box=move.bounding_box()
            x_before=pane.bounding_box()["x"]
            editor.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
            editor.mouse.down()
            editor.mouse.move(box["x"]+box["width"]/2-48,box["y"]+box["height"]/2+12,steps=4)
            editor.mouse.up()
            assert round(pane.bounding_box()["x"])==round(x_before)-48
            saved_position=pane.bounding_box()
            assert editor.frame_locator("#preview").locator("html").evaluate("e=>e.ownerDocument.defaultView.innerWidth")==390
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_dock
            editor.reload()
            expect(editor.locator("html")).to_have_attribute("data-builder-ready","true")
            expect(editor.locator("main")).to_have_attribute("data-inspector","floating")
            assert round(pane.bounding_box()["width"])==292
            assert round(pane.bounding_box()["x"])==round(saved_position["x"])
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_dock
            editor.set_viewport_size({"width":390,"height":844})
            expect(editor.locator("main")).to_have_attribute("data-inspector","docked")
            expect(move).to_be_hidden()
            editor.set_viewport_size({"width":1440,"height":900})
            expect(editor.locator("main")).to_have_attribute("data-inspector","floating")
            editor.locator("#reset-workspace-layout").click()
            expect(editor.locator("main")).to_have_attribute("data-inspector","docked")
            expect(right).to_have_attribute("aria-valuenow","260")
            expect(left).to_have_attribute("aria-valuenow","230")
            assert editor.evaluate("JSON.stringify(webPaletteScene.snapshot())")==before_dock
            report["workspace"]["floatingInspectorPreferences"]=True
            assert not editor_errors,editor_errors

            # Two real IndexedDB clients opened at the same revision. A stale
            # writer must not overwrite the winning draft; reload recovers it.
            second=context.new_page()
            second.goto(origin+"/builder/?workflow=classic")
            expect(second.locator("html")).to_have_attribute("data-builder-ready","true")
            editor.locator('[data-id="page"]').click()
            editor.locator("#inspect-html").click()
            editor.locator("#page-title").fill("QA winning draft")
            editor.locator("#page-title").press("Tab")
            expect(editor.locator("#workspace-status")).to_have_attribute("data-state","saved")
            second.locator('[data-id="page"]').click()
            second.locator("#inspect-html").click()
            second.locator("#page-title").fill("QA stale draft")
            second.locator("#page-title").press("Tab")
            expect(second.locator("#workspace-status")).to_contain_text("another tab")
            expect(second.locator("#header-save-state")).to_have_attribute("data-state","error")
            expect(second.locator("#header-save-state")).to_contain_text("another tab")
            report["workspace"]["conflictBlocked"]=True
            assert second.evaluate("webPaletteScene.snapshot().title")=="QA stale draft"
            second.reload()
            expect(second.locator("html")).to_have_attribute("data-builder-ready","true")
            assert second.evaluate("webPaletteScene.snapshot().title")=="QA winning draft"
            report["workspace"]["winningDraftRecovered"]=True
            second.close()

            # Real standalone HTML is served under a synthetic local URL.
            # Only the main document request is fulfilled; all subrequests
            # are recorded and blocked. Browser CSP remains active.
            offline=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
            address="http://offline.builder.test/export"
            payload={"html":""}
            requests=[];errors=[];console_errors=[]
            offline.on("pageerror",lambda e:errors.append(str(e)))
            offline.on("console",lambda m:console_errors.append(m.text[:500]) if m.type=="error" else None)
            def route(r):
                if r.request.url==address and r.request.is_navigation_request():
                    r.fulfill(status=200,content_type="text/html; charset=utf-8",body=payload["html"])
                elif r.request.url=="http://offline.builder.test/favicon.ico" and r.request.resource_type=="other":
                    # Chromium may request its implicit browser favicon even when HTML declares none.
                    r.fulfill(status=204,body="")
                else:
                    requests.append(r.request.url)
                    r.abort()
            offline.route("**/*",route)
            cdp=offline.context.new_cdp_session(offline)
            cdp.send("Performance.enable")
            reference=context.new_page()
            reference.on("pageerror",lambda e:report["errors"].append({"reference":str(e)}))
            # Editable native layout values, not imported CSS. Validate the
            # five hero variants in both locales before rendering the matrix.
            hero_specs=editor.evaluate("""()=>{
                const results=[];
                for(const locale of ['en','fa'])for(const v of WPTemplates.supported.home){
                    const cap={},d=WPTemplates.build({home:v},locale,null,cap);
                    const section=WPScene.find(d.root,cap.targets.home),copy=WPScene.find(d.root,cap.groups['home:copy']);
                    const heading=copy.children.find(n=>n.tag==='h1');
                    const art=cap.media['home:art']?.[0],image=art?WPScene.find(d.root,art):null;
                    results.push({locale,v,section:section.layout,copy:copy.layout,heading:heading.style,
                        art:image?.layout||null,root:d.root.layout});
                }return results
            }""")
            assert len(hero_specs)==10
            for spec in hero_specs:
                assert spec["section"]["maxWidth"]==1280 and spec["section"]["mobile"]["padding"]==16
                assert spec["root"]["mobile"]["padding"]==0
                assert spec["heading"]["fontSize"]<=48
                assert spec["heading"]["lineHeight"]==(140 if spec["locale"]=="fa" else 115)
                if spec["v"]=="split":
                    assert spec["copy"]["minHeight"]==300 and spec["copy"]["mobile"]["minHeight"]==0
                    assert spec["art"]["imageRatio"]=="4:3" and spec["art"]["mobile"]["imageRatio"]=="16:9"
                if spec["v"]=="centered":
                    assert spec["copy"]["maxWidth"]==800 and spec["art"]["imageRatio"]=="5:2"
            report["workspace"]["nativeHeroRefinement"]=True
            # Native variants remain distinguishable and editable.
            section_specs=editor.evaluate("""()=>{
                const specs=[];
                for(const locale of ['en','fa']){
                    const cap={},d=WPTemplates.build({services:'list',work:'featured',pricing:'editorial'},locale,null,cap);
                    const s=WPScene.find(d.root,cap.targets.services),w=WPScene.find(d.root,cap.targets.work),p=WPScene.find(d.root,cap.targets.pricing);
                    const service=s.children.find(n=>n.name==='Service list'),featured=w.children.find(n=>n.name==='Featured case'),support=w.children.find(n=>n.name==='Supporting cases'),plans=p.children.find(n=>n.name==='Editorial engagements');
                    specs.push({locale,service:service.children.map(n=>n.layout),featured:featured.layout,featuredArt:featured.children[0].layout,supportArt:support.children.map(n=>n.children.find(c=>c.kind==='image').layout),plans:plans.children.map(n=>n.layout)});
                }
                return specs
            }""")
            assert len(section_specs)==2
            for spec in section_specs:
                assert len(spec["service"])==len(spec["plans"])==3
                assert all(x["mode"]=="grid" and x["tracks"]==[1,4,6,4] and x["mobile"]["columns"]==1 for x in spec["service"])
                assert spec["featured"]["tracks"]==[8,5] and spec["featured"]["mobile"]["columns"]==1
                assert spec["featuredArt"]["imageRatio"]=="16:9"
                assert len(spec["supportArt"])==2 and all(x["imageRatio"]=="3:1" and x["mobile"]["imageRatio"]=="16:9" for x in spec["supportArt"])
                assert all(x["mode"]=="grid" and x["tracks"]==[4,7,4] and x["mobile"]["mode"]=="stack" for x in spec["plans"])
            report["workspace"]["nativeSectionRefinement"]=True
            remaining_specs=editor.evaluate("""()=>{
                const specs=[];
                for(const locale of ['en','fa']){
                    const cap={},d=WPTemplates.build({studio:'editorial',approach:'timeline',insights:'magazine',contact:'split',footer:'directory'},locale,null,cap);
                    const find=id=>WPScene.find(d.root,id),region=id=>find(cap.targets[id]);
                    const principles=region('studio').children.find(n=>n.name==='Studio layout').children.find(n=>n.name==='Principles');
                    const steps=region('approach').children.find(n=>n.kind==='tabs');
                    const journal=region('insights').children.find(n=>n.name==='Journal');
                    const lead=find(cap.media['insights:searchArt'][0]);
                    const contact=region('contact').children.find(n=>n.name==='Contact layout');
                    specs.push({locale,principles:principles.layout,stages:steps.children.map(n=>n.layout),stageArt:cap.media['approach:stageArt'].map(id=>find(id).layout),journal:journal.layout,lead:lead.layout,contact:contact.layout,footer:region('footer').layout});
                }
                return specs
            }""")
            assert len(remaining_specs)==2
            for spec in remaining_specs:
                assert spec["principles"]["columns"]==3 and spec["principles"]["mobile"]["columns"]==1
                assert len(spec["stages"])==len(spec["stageArt"])==4
                assert all(x["tracks"]==[6,5] and x["mobile"]["columns"]==1 for x in spec["stages"])
                assert all(x["imageRatio"]=="5:2" and x["mobile"]["imageRatio"]=="16:9" for x in spec["stageArt"])
                assert spec["journal"]["tracks"]==[7,5] and spec["lead"]["imageRatio"]=="4:3"
                assert spec["contact"]["tracks"]==[5,6] and spec["contact"]["mobile"]["columns"]==1
                assert spec["footer"]["tracks"]==[1,2] and spec["footer"]["mobile"]["mode"]=="stack"
            # Adding children clones the scene. Regress every process variant,
            # including the diagram branch, after all children have been built.
            process_specs=editor.evaluate("""()=>{
                const rows=[];
                for(const locale of ['en','fa'])for(const variant of WPTemplates.supported.approach){
                    const cap={},d=WPTemplates.build({approach:variant},locale,null,cap);
                    const steps=WPScene.find(d.root,cap.targets.approach).children.find(n=>n.kind==='tabs');
                    rows.push({locale,variant,stages:steps.children.map(n=>({layout:n.layout,copy:n.children[0].style,children:n.children.map(c=>c.kind)}))});
                }return rows
            }""")
            assert len(process_specs)==8
            for spec in process_specs:
                assert len(spec["stages"])==4
                for stage in spec["stages"]:
                    assert stage["layout"]["padding"]==16
                    if spec["variant"]=="diagram":
                        assert stage["layout"]["align"]=="center"
                        assert stage["copy"]["textAlign"]=="center"
                        assert stage["children"]==["text"]
                    else:
                        assert stage["layout"]["mode"]=="grid" and stage["layout"]["tracks"]==[6,5]
                        assert stage["layout"]["mobile"]["columns"]==1
                        assert stage["children"]==["text","image"]
            report["workspace"]["remainingSectionRefinement"]=True
            def build(choices,lang,theme):
                result=editor.evaluate("""([choices,lang,theme,palette])=>{
                    const t=performance.now(),d=WPTemplates.build(choices,lang,WPBuilderDesign.project(palette,theme));
                    const built=performance.now(),html=WPScene.render(d);
                    return {html,buildMs:built-t,compileMs:performance.now()-built}
                }""",[choices,lang,theme,PALETTE])
                return result
            def load(case,compiled,width,lang,theme):
                payload["html"]=compiled["html"]
                requests.clear();errors.clear();console_errors.clear()
                offline.set_viewport_size({"width":width,"height":900})
                started=perf_counter()
                offline.goto(address,wait_until="load")
                offline.evaluate("Promise.all([...document.images].map(e=>e.decode().catch(()=>null)))")
                elapsed=round((perf_counter()-started)*1000)
                data=offline.evaluate(METRICS)
                perf={x["name"]:x["value"] for x in cdp.send("Performance.getMetrics")["metrics"]}
                script_hashes=offline.locator("script").evaluate_all("els=>els.map(e=>e.textContent)")
                for script in script_hashes:
                    digest=base64.b64encode(sha256(script.encode("utf-8")).digest()).decode("ascii")
                    assert "sha256-"+digest in payload["html"],(case,"CSP hash mismatch")
                expected="rtl" if lang=="fa" else "ltr"
                assert offline.locator("html").get_attribute("dir")==expected,case
                row={"case":case,"width":width,"lang":lang,"theme":theme,
                    "buildMs":round(compiled["buildMs"],2),"compileMs":round(compiled["compileMs"],2),
                    "loadMs":elapsed,"htmlBytes":len(payload["html"].encode("utf-8")),
                    "cdp":{"nodes":perf.get("Nodes"),"heapBytes":perf.get("JSHeapUsedSize")},
                    "geometry":data,"requests":list(requests),"errors":list(errors),"consoleErrors":list(console_errors)}
                if case.startswith("preset-cinematic-") and width<=700:
                    assert offline.evaluate("""()=>{const hero=[...document.querySelectorAll('h1')][0];const image=hero?.parentElement?.parentElement?.querySelector('img');return !!image&&getComputedStyle(image).position!=='absolute'}"""), "Mobile immersive artwork must be in flow"
                report["cases"].append(row)
                assert not (requests or errors or console_errors or data["brokenImages"] or data["duplicateIds"] or data["missingFragments"]),(case,row)
                return row
            for lang in ("en","fa"):
                for section in CAT["sections"]:
                    for variant in section["variants"]:
                        choices={section["id"]:variant["id"]}
                        for width,theme in ((1440,"light"),(390,"dark")):
                            name=f"variant-{section['id']}-{variant['id']}-{lang}-{width}-{theme}"
                            load(name,build(choices,lang,theme),width,lang,theme)
                    print("VARIANTS",lang,section["id"],flush=True)
            for preset in CAT["presets"]:
                for lang in ("en","fa"):
                    for width,theme in ((320,"dark"),(390,"dark"),(768,"light"),(1440,"light")):
                        name=f"preset-{preset['id']}-{lang}-{width}-{theme}"
                        row=load(name,build(preset["choices"],lang,theme),width,lang,theme)
                        # Paired evidence, same preset/palette/theme/language/width;
                        # legacy minimal recipe is a reference, not pixel equality.
                        if (lang,width) in (("en",1440),("fa",390)):
                            native_name=name+"-native.png"
                            legacy_name=name+"-legacy.png"
                            offline.screenshot(path=str(OUT/native_name),full_page=True)
                            axe_scan(offline,name,report["axe"])
                            reference.set_viewport_size({"width":width,"height":900})
                            reference.goto(origin+"/wireframes/compose/?"+urlencode({"preset":preset["id"],"lang":lang,"theme":theme,"palette":PALETTE,"style":"minimal","notes":"0"}))
                            expect(reference.locator("html")).to_have_attribute("data-style-ready","true")
                            reference.screenshot(path=str(OUT/legacy_name),full_page=True)
                            report["pairs"].append({"case":name,"native":native_name,"legacy":legacy_name,
                                "nativeHeight":row["geometry"]["height"],"legacyHeight":reference.evaluate("document.documentElement.scrollHeight"),
                                "comparison":"same inputs, different rendering systems; manual visual assessment required"})
                print("PRESET",preset["id"],flush=True)
            assert len(report["cases"])==204 and len(report["pairs"])==10 and len(report["axe"])==14
            assert not report["errors"],report["errors"]
            assert not any(c["geometry"]["scrollWidth"]>c["width"]+1 for c in report["cases"]), "Export overflow regression; inspect report.json"
            assert not any(a["violations"] for a in report["axe"]), "Accessibility violations; inspect report.json"
            assert report["editorMobileGeometry"]["scrollWidth"]<=390+1, "Narrow editor overflow"
            browser.close()
    except Exception:
        report["errors"].append({"traceback":traceback.format_exc()})
        raise
    finally:
        server.shutdown();server.server_close()
        report["summary"]={"cases":len(report["cases"]),"pairs":len(report["pairs"]),"axeCases":len(report["axe"]),
            "overflowCases":[c["case"] for c in report["cases"] if c["geometry"]["scrollWidth"]>c["width"]+1],
            "axeRules":sorted({v["id"] for a in report["axe"] for v in a["violations"]}),
            "axeViolationNodes":sum(len(v["nodes"]) for a in report["axe"] for v in a["violations"]),
            "incompleteRules":sorted({v["id"] for a in report["axe"] for v in a["incomplete"]}),
            "maxLoadMs":max((c["loadMs"] for c in report["cases"]),default=0),
            "maxCompileMs":max((c["compileMs"] for c in report["cases"]),default=0),
            "errors":len(report["errors"])}
        (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
        print("BUILDER QA SUMMARY",json.dumps(report["summary"],ensure_ascii=False),flush=True)

if __name__=="__main__":
    main()
