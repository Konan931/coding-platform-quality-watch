import json
from playwright.sync_api import sync_playwright

SAME_LINE = {
    "solution_strong": '<div><strong id="a">Hint:</strong> <a id="b" href="#">Press Space to Jump</a></div>',
    "no_wrapper": '<div><span id="a"></span>Hint: <a id="b" href="#">Press Space to Jump</a></div>',
    "block_p": '<div><p id="a" style="margin:0">Hint:</p> <a id="b" href="#">Press Space to Jump</a></div>',
}
FLEX = """
<div id="c" style="display:flex;width:600px">
  <div id="i1" style="flex-grow:1;flex-basis:100px">A</div>
  <div id="i2" style="flex-grow:%s;flex-basis:100px">B</div>
</div>"""

results = {"same_line": {}, "flex_grow": {}}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    for name, html in SAME_LINE.items():
        page.set_content(html)
        if name == "no_wrapper":
            top_a = page.evaluate("(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('div').childNodes[1]); return r.getBoundingClientRect().top; })()")
        else:
            top_a = page.evaluate("document.getElementById('a').getBoundingClientRect().top")
        top_b = page.evaluate("document.getElementById('b').getBoundingClientRect().top")
        results["same_line"][name] = {"topHint": top_a, "topLink": top_b, "sameLine": abs(top_a - top_b) < 1}
    for second in ["0", "1"]:
        page.set_content(FLEX % second)
        w1 = page.evaluate("document.getElementById('i1').getBoundingClientRect().width")
        w2 = page.evaluate("document.getElementById('i2').getBoundingClientRect().width")
        results["flex_grow"][f"item1_grow1_item2_grow{second}"] = {"container": 600, "basis": 100, "item1": w1, "item2": w2}
    browser.close()
print(json.dumps(results, indent=2))
