"""Run against the production bundle, with an isolated Chromium profile."""
import os, socket, subprocess, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright, expect

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
key = "rechner_pro_state_v1"
server = subprocess.Popen(["node","dist/index.cjs"], env={**os.environ,"NODE_ENV":"production","PORT":str(port)})
errors = []
try:
    for attempt in range(60):
        try:
            with urllib.request.urlopen(base, timeout=1) as r:
                assert r.status == 200 and server.poll() is None
            break
        except OSError:
            time.sleep(.15)
    else:
        raise RuntimeError("Server startup failed")
    with tempfile.TemporaryDirectory() as profile, sync_playwright() as pw:
        decline=[False]
        def open_page():
            ctx = pw.chromium.launch_persistent_context(profile, headless=True,
                executable_path=os.environ.get("CHROMIUM_PATH"), timezone_id="Europe/Berlin",
                viewport={"width":1440,"height":1080})
            ctx.route("**/*",lambda route: route.continue_() if route.request.url.startswith(base+"/")
                      else route.fulfill(status=200,content_type="text/css",body=""))
            page = ctx.new_page()
            page.set_default_timeout(6500)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
            page.on("dialog",lambda d: d.dismiss() if decline[0] else d.accept())
            page.add_init_script("window.print=()=>window.printed=true")
            return ctx,page
        ctx,p=open_page()
        def state():
            return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
        def button(name):
            return p.get_by_role("button", name=name,exact=True)
        p.goto(base+"/pos")
        products=[dict(id=str(n),name="Test"+str(n),price=n,stock=5,category="Test",unit="Stk",color="") for n in (8,9)]
        p.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify(v))",[key,dict(products=products,
           cart=[],sales=[],debtors=[],dailyClosings=[],auditLog=[],settings=dict(pin="",isPinEnabled=False,autoLockMinutes=0,checkDispenseLimit=False))])
        def buy(n,method):
            p.goto(base+"/pos")
            p.get_by_text("Test"+str(n),exact=True).click()
            button("Zahlen").click()
            dialog=p.get_by_role("dialog")
            if method=="Bar":
                dialog.locator("input").fill(str(n))
            elif method=="Karte":
                button("Karte").click()
            else:
                button("Offen").click()
                dialog.locator("input").fill("Testkonto")
            before=len(state()["sales"])
            button("Kartenzahlung erfolgreich" if method=="Karte" else "Zahlung abschließen").dblclick()
            receipt=p.locator("[data-receipt]")
            expect(receipt).to_be_visible()
            p.wait_for_function("([k,n])=>JSON.parse(localStorage.getItem(k)).sales.length===n",arg=[key,before+1])
            sale=state()["sales"][0]
            assert sale["paymentMethod"]==method and sale["total"]==n
            expect(receipt).to_contain_text(sale["id"])
            expect(receipt).to_contain_text("Test"+str(n))
            p.emulate_media(media="print")
            expect(p.locator("#root")).to_be_hidden()
            expect(receipt).to_be_visible()
            assert len(p.pdf())>1000
            p.emulate_media(media="screen")
            button("Drucken").click()
            assert p.evaluate("window.printed")
            print("receipt, print media, double click:",method,n)
        buy(8,"Bar")
        buy(9,"Karte")
        p.reload()
        expect(button("Zahlen")).to_be_visible()
        assert len(state()["sales"])==2 and [i["stock"] for i in state()["products"]]==[4,4]
        p.goto(base+"/closing")
        p.get_by_placeholder("0.00").fill("8")
        button("Tagesabschluss buchen").click()
        bill=p.locator("[data-receipt]")
        for amount in ("€8.00","€9.00","€17.00","€0.00"):
            expect(bill).to_contain_text(amount)
        button("Drucken & Schließen").click()
        assert p.evaluate("window.printed")
        ctx.close()
        ctx,p=open_page()
        p.goto(base+"/closing")
        expect(button("Tagesabschluss buchen")).to_be_visible()
        s=state()
        assert len(s["dailyClosings"])==1
        c=s["dailyClosings"][0]
        assert [c[k] for k in ("expectedCash","cardRevenue","totalRevenue","difference","salesCount")]==[8,9,17,0,2]
        assert [x["refId"] for x in s["auditLog"] if x["type"]=="DAILY_CLOSING"]==[c["id"]]
        print("reload, browser restart, closing, audit OK")
        buy(8,"Schulden")
        buy(9,"Schulden")
        assert len(state()["debtors"])==1 and state()["debtors"][0]["balance"]==17
        p.goto(base+"/traceability")
        button("Stornieren").first.click()
        p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).sales[0].status==='cancelled'",arg=key)
        p.reload()
        expect(button("Stornieren").first).to_be_visible()
        assert state()["debtors"][0]["balance"]==8 and state()["products"][1]["stock"]==4
        p.goto(base+"/debtor/"+state()["debtors"][0]["id"])
        button("Posten").click()
        dialog=p.get_by_role("dialog")
        dialog.get_by_placeholder("z.B. Cola 0.5L").fill("Extra")
        dialog.get_by_placeholder("1",exact=True).fill("1,25")
        dialog.get_by_placeholder("0.00").fill("8")
        button("Posten speichern").click()
        p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).debtors[0].balance===18",arg=key)
        button("Zahlung erfassen").click()
        dialog.get_by_placeholder("18.00").fill("19")
        button("Jetzt buchen").click()
        assert state()["debtors"][0]["payments"]==[]
        dialog.get_by_placeholder("18.00").fill("3,00")
        button("Jetzt buchen").click()
        p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).debtors[0].balance===15",arg=key)
        expect(dialog).to_have_count(0)
        expect(button("Manuellen Posten entfernen")).to_have_count(2)
        assert button("Manuellen Posten entfernen").evaluate_all("bs => bs.length===2 && bs.every(b=>b.disabled)")
        p.goto(base+"/traceability")
        notices=[]
        p.on("dialog",lambda d: notices.append(d.message))
        button("Stornieren").first.click()
        assert notices and "Zahlungen" in notices[-1]
        assert state()["sales"][1]["status"]=="completed" and state()["products"][0]["stock"]==3
        print("manual item, decimal comma, overpayment, payment and cancellation guard OK")
        p.goto(base+"/debtor/"+state()["debtors"][0]["id"])
        decline[0]=True
        button("Zahlung stornieren").click()
        assert state()["debtors"][0]["balance"]==15
        decline[0]=False
        button("Zahlung stornieren").click()
        expect(button("Zahlung stornieren")).to_have_count(0)
        p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).debtors[0].balance===18",arg=key)
        restored=state()
        assert restored["products"][0]["stock"]==3
        payment=restored["debtors"][0]["payments"][0]
        assert payment["status"]=="cancelled"
        assert [x["refId"] for x in restored["auditLog"] if x["type"]=="CANCEL_PAYMENT"]==[payment["id"]]
        p.goto(base+"/traceability")
        button("Stornieren").first.click()
        p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).sales[1].status==='cancelled'",arg=key)
        p.reload()
        expect(button("Stornieren")).to_have_count(2)
        assert state()["debtors"][0]["balance"]==10 and state()["products"][0]["stock"]==4
        print("payment reversal dismissed, confirmed, audited; credit reversal after reload OK")
        assert not errors,errors
        print("new and existing customer, reversal, persistence, console OK")
        ctx.close()
finally:
    server.terminate()
    server.wait(timeout=10)
