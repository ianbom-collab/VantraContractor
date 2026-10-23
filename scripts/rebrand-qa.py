import base64
import json
import os
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

origin = os.environ.get("QA_ORIGIN", "http://127.0.0.1:3120").rstrip("/")
root = Path("artifacts/rebrand")
after = root / "after"
after.mkdir(parents=True, exist_ok=True)
content = json.loads(Path("src/data/content.json").read_text(encoding="utf-8"))
before = json.loads((root / "before/geometry.json").read_text(encoding="utf-8"))
checks = []
measurements = []
comparisons = []


def check(name, passed, detail=None):
    checks.append({"name": name, "passed": bool(passed), "detail": detail})
    print(("PASS " if passed else "FAIL ") + name, flush=True)


def navigate(route):
    goto_url(origin + route)
    wait_for_load()
    for attempt in range(80):
        if js("document.fonts.status === 'loaded' && document.readyState === 'complete'"):
            break
        time.sleep(0.1)
    time.sleep(0.3)
    if js("!!document.querySelector('[role=dialog]')"):
        key("Escape", 27)
        time.sleep(0.4)


def click_node(backend_id):
    cdp("DOM.scrollIntoViewIfNeeded", backendNodeId=backend_id)
    time.sleep(0.15)
    box = cdp("DOM.getBoxModel", backendNodeId=backend_id)["model"]["content"]
    position_x, position_y = sum(box[0::2]) / 4, sum(box[1::2]) / 4
    cdp("Input.dispatchMouseEvent", type="mousePressed", x=position_x, y=position_y, button="left", clickCount=1)
    cdp("Input.dispatchMouseEvent", type="mouseReleased", x=position_x, y=position_y, button="left", clickCount=1)
    time.sleep(0.15)


def click_name(name, role="button"):
    nodes = cdp("Accessibility.getFullAXTree")["nodes"]
    node = next(node for node in nodes if node.get("role", {}).get("value") == role and node.get("name", {}).get("value", "").strip().casefold() == name.casefold())
    click_node(node["backendDOMNodeId"])


def selector_node(selector):
    document = cdp("DOM.getDocument")["root"]["nodeId"]
    node_id = cdp("DOM.querySelector", nodeId=document, selector=selector)["nodeId"]
    return cdp("DOM.describeNode", nodeId=node_id)["node"]["backendNodeId"]


def key(name, virtual, modifiers=0):
    cdp("Input.dispatchKeyEvent", type="keyDown", key=name, windowsVirtualKeyCode=virtual, modifiers=modifiers)
    cdp("Input.dispatchKeyEvent", type="keyUp", key=name, windowsVirtualKeyCode=virtual, modifiers=modifiers)


def fill(selector, value):
    click_node(selector_node(selector))
    key("a", 65, 2)
    cdp("Input.insertText", text=value)


def screenshot(name):
    size = js("({width:document.documentElement.clientWidth,height:document.documentElement.scrollHeight})")
    shot = cdp("Page.captureScreenshot", format="png", captureBeyondViewport=True, clip={"x": 0, "y": 0, "width": size["width"], "height": size["height"], "scale": 1})
    (after / name).write_bytes(base64.b64decode(shot["data"]))


measure_script = """(() => {
  const rect = element => { const box = element.getBoundingClientRect(); return { x: box.x, y: box.y + scrollY, width: box.width, height: box.height }; };
  return {
    sections: [...document.querySelectorAll('main section')].map(rect),
    headings: [...document.querySelectorAll('main h1,main h2')].map(element => ({ text: element.textContent, size: getComputedStyle(element).fontSize, ...rect(element) })),
    header: rect(document.querySelector('body > header')), footer: rect(document.querySelector('footer')),
    height: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth > innerWidth,
    broken: [...document.images].filter(image => image.complete && !image.naturalWidth).map(image => image.currentSrc),
    oldBrand: /arctex|rumah teduh|kayu loft|villa saka|atrium niaga|selasar ampat|tangga bening|ruang cahaya|dapur terbuka|balai senja|hans dian|munawar zikri|62811288399|gading kirana/i.test(document.body.textContent + [...document.querySelectorAll('[href],[src],[alt],[aria-label],meta')].map(element => [...element.attributes].map(attribute => attribute.value).join(' ')).join(' ')),
    errors: window.__qaErrors || [], title: document.title,
    links: [...document.querySelectorAll('a[href]')].map(element => element.getAttribute('href')),
    images: [...document.images].map(image => ({src: image.getAttribute('src'), alt: image.alt, ...rect(image)}))
  };
})()"""

target = new_tab(origin)
wait_for_load()
cdp("Page.addScriptToEvaluateOnNewDocument", source="""(() => {
  window.__qaErrors = [];
  const originalError = console.error;
  console.error = (...args) => { window.__qaErrors.push(args.map(String).join(' ')); originalError.apply(console, args); };
  addEventListener('error', event => window.__qaErrors.push(event.message));
  addEventListener('unhandledrejection', event => window.__qaErrors.push(String(event.reason)));
})()""")
routes = ["/", "/works"] + ["/works/" + project["slug"] for project in content["projects"]]
for width, height in [(1440, 900), (1920, 1080), (768, 1024), (390, 844), (375, 812)]:
    cdp("Emulation.setDeviceMetricsOverride", width=width, height=height, deviceScaleFactor=1, mobile=width < 640)
    cdp("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
    for route in routes:
        navigate(route)
        js("window.scrollTo(0,document.body.scrollHeight)")
        time.sleep(0.25)
        js("window.scrollTo(0,0)")
        time.sleep(0.2)
        measured = js(measure_script)
        measured.update(width=width, route=route)
        measurements.append(measured)
        check(str(width) + " " + route, not measured["overflow"] and not measured["broken"] and not measured["oldBrand"] and not measured["errors"] and "VANTRA STUDIO" in measured["title"], {"overflow": measured["overflow"], "broken": measured["broken"], "oldBrand": measured["oldBrand"], "errors": measured["errors"]})
        if route in ["/", "/works", "/works/sela-residence"]:
            original_route = "/works/rumah-teduh" if route == "/works/sela-residence" else route
            baseline = next(row for row in before if row["width"] == width and row["route"] == original_route)
            sections = [{"index": index, "heightDelta": round(current["height"] - previous["height"], 3), "widthDelta": round(current["width"] - previous["width"], 3), "yDelta": round(current["y"] - previous["y"], 3)} for index, (current, previous) in enumerate(zip(measured["sections"], baseline["sections"]))]
            comparisons.append({"width": width, "route": route, "sections": sections, "footerHeightDelta": measured["footer"]["height"] - baseline["footer"]["height"], "totalHeightDelta": measured["height"] - baseline["height"]})
            check(str(width) + " " + route + " section geometry preserved", all(abs(section["heightDelta"]) < 1 and abs(section["widthDelta"]) < 1 and abs(section["yDelta"]) < 1 for section in sections) and abs(measured["footer"]["height"] - baseline["footer"]["height"]) < 1)
            check(str(width) + " " + route + " structure and type scale preserved", len(measured["sections"]) == len(baseline["sections"]) and [heading["size"] for heading in measured["headings"]] == [heading["size"] for heading in baseline["headings"]] and abs(measured["header"]["height"] - baseline["header"]["height"]) < 1)
        if width in [1440, 390] or route in ["/", "/works", "/works/sela-residence"]:
            screenshot(str(width) + "-" + ("home" if route == "/" else route.strip("/").replace("/", "-")) + ".png")

    navigate("/")
    cdp("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
    for cycle in range(2):
        click_name("Open menu")
        time.sleep(0.5)
        check(str(width) + " fullscreen menu bounds " + str(cycle), js("(() => {let d=document.querySelector('[role=dialog]');let r=d?.getBoundingClientRect();return !!r && Math.abs(r.x)<1 && Math.abs(r.y)<1 && Math.abs(r.width-innerWidth)<1 && Math.abs(r.height-innerHeight)<1 && d.contains(document.activeElement)})()"))
        if cycle == 0:
            shot = cdp("Page.captureScreenshot", format="png")
            (after / (str(width) + "-menu.png")).write_bytes(base64.b64decode(shot["data"]))
            for press in range(9):
                key("Tab", 9)
            check(str(width) + " focus trap", js("document.querySelector('[role=dialog]').contains(document.activeElement)"))
            key("Escape", 27)
        else:
            click_name("Close menu")
        time.sleep(0.5)
        check(str(width) + " close restores focus and input " + str(cycle), js("!document.querySelector('[role=dialog]') && document.activeElement.getAttribute('aria-label')==='Open menu' && getComputedStyle(document.body).pointerEvents !== 'none' && !document.body.hasAttribute('data-scroll-locked')"))

cdp("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=1, mobile=True)
cdp("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
for label, anchor in [("Services", "services"), ("Contact", "contact"), ("About", "about")]:
    navigate("/works/sela-residence")
    click_name("Open menu")
    click_name(label, "link")
    time.sleep(0.5)
    check(label + " cross-page anchor", js("location.pathname==='/' && location.hash==='#" + anchor + "' && !document.querySelector('[role=dialog]')"))
    check(label + " fixed-header offset", js("Math.abs(document.querySelector('#" + anchor + "').getBoundingClientRect().top-document.querySelector('.site-header').getBoundingClientRect().height)<2"))

navigate("/")
click_name("Open menu")
click_name("Work", "link")
time.sleep(0.5)
check("Work menu navigation", js("location.pathname==='/works' && !document.querySelector('[role=dialog]')"))
navigate("/")
click_name("Next team member")
check("team scroller advances", js("document.querySelector('.team-scroller').scrollLeft>0"))
click_name("Previous team member")
check("team scroller returns", js("document.querySelector('.team-scroller').scrollLeft<2"))
click_name("Send inquiry")
check("empty inquiry rejected", js("document.querySelectorAll('[aria-invalid=true]').length===3 && document.activeElement.id==='inquiry-name'"))
fill("#inquiry-name", "Alex & Sam")
fill("#inquiry-email", "invalid")
fill("#inquiry-message", "A quiet home.\nPlease discuss the next steps.")
click_name("Send inquiry")
check("invalid email rejected", js("document.querySelector('#inquiry-email').getAttribute('aria-invalid')==='true'"))
fill("#inquiry-email", "alex@example.com")
js("window.__handoff='';window.open=url=>{window.__handoff=url;return {opener:null}}")
click_name("Send inquiry")
handoff = urlparse(js("window.__handoff"))
message = parse_qs(handoff.query).get("text", [""])[0]
check("inquiry uses supplied WhatsApp with encoded content", handoff.netloc == "wa.me" and handoff.path == "/628123456789" and "VANTRA STUDIO" in message and "Alex & Sam" in message)
js("window.open=()=>null")
click_name("Send inquiry")
check("blocked pop-up reported honestly", js("document.querySelector('.form-actions [role=alert]')?.textContent.includes('blocked WhatsApp')"))
check("supplied email linked", js("!!document.querySelector('a[href=\"mailto:mail@furniture.com\"]')"))

navigate("/works/sela-residence")
click_name("Next image")
check("gallery next", js("document.querySelector('.gallery-indicators [aria-current=true]').getAttribute('aria-label')==='Go to image 2'"))
click_name("Previous image")
click_name("Previous image")
check("gallery wraps backwards", js("document.querySelector('.gallery-indicators [aria-current=true]').getAttribute('aria-label')==='Go to image 10'"))
click_name("Go to image 4")
key("ArrowRight", 39)
check("gallery indicators and keyboard", js("document.querySelector('.gallery-indicators [aria-current=true]').getAttribute('aria-label')==='Go to image 5'"))
fill("#inquiry-name", "Alex")
fill("#inquiry-email", "alex@example.com")
fill("#inquiry-message", "Discuss this study.")
js("window.__handoff='';window.open=url=>{window.__handoff=url;return {opener:null}}")
click_name("Send inquiry")
check("detail inquiry includes renamed context", "Regarding: Sela Residence" in parse_qs(urlparse(js("window.__handoff")).query).get("text", [""])[0])

legacy = ["rumah-teduh", "kayu-loft", "villa-saka", "atrium-niaga", "selasar-ampat", "tangga-bening", "ruang-cahaya", "dapur-terbuka", "balai-senja"]
for old, project in zip(legacy, content["projects"]):
    navigate("/works/" + old)
    check("legacy redirect " + project["slug"], js("location.pathname") == "/works/" + project["slug"])
navigate("/works/not-a-project")
check("unknown project uses 404", js("document.querySelector('h1').textContent.includes('not found')"))
navigate("/")
cdp("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
initial = js("document.querySelector('.hero-image[data-active=true]').getAttribute('src')")
time.sleep(3.3)
check("hero advances under normal motion", js("document.querySelector('.hero-image[data-active=true]').getAttribute('src')") != initial)
cdp("DOM.focus", backendNodeId=selector_node(".hero-pause"))
cdp("Input.dispatchKeyEvent", type="keyDown", key=" ", code="Space", windowsVirtualKeyCode=32)
cdp("Input.dispatchKeyEvent", type="keyUp", key=" ", code="Space", windowsVirtualKeyCode=32)
time.sleep(0.2)
check("hero pause accessible through keyboard", js("document.querySelector('.hero-pause').textContent==='Play slideshow'"))
initial = js("document.querySelector('.hero-image[data-active=true]').getAttribute('src')")
time.sleep(3.3)
check("hero pause holds frame", js("document.querySelector('.hero-image[data-active=true]').getAttribute('src')") == initial)

(root / "measurements.json").write_text(json.dumps(measurements, indent=2), encoding="utf-8")
(root / "geometry-comparison.json").write_text(json.dumps(comparisons, indent=2), encoding="utf-8")
(root / "checks.json").write_text(json.dumps(checks, indent=2), encoding="utf-8")
print(json.dumps({"checks": len(checks), "failed": sum(not row["passed"] for row in checks), "target": target}), flush=True)
assert all(row["passed"] for row in checks), "Browser checks failed; see artifacts/rebrand/checks.json"
