"""Run from any directory with Python 3.10+ and JDK 17: python tests/check.py /path/to/owl.jar"""

import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
WIDGET = HERE.parent / "widgets/bauliere/meimei/widget.owl"
HOUR, DAY = 3600, 86400
# New York's clocks advance on Sunday, March 8, 2026. Start on Saturday at 05:00.
START = int(datetime(2026, 3, 7, 10, tzinfo=timezone.utc).timestamp())
LOOKS, DAYS = 14, 140
SEEDS = (37, 1842, 35167)
DAILY = "day dateKey look seed total unlocked pending lastGift revealed known place".split()
WATCH = DAILY + "mood dayText statusText active act meals pets plays fives fed bond weather sky held quiet album visibleCount tray course dishId mealtime weakUntil firstNine firstEleven deck visits latest care tastes favorite trait familiar journal confirming greeting".split()


def sunrise(day):
    """Local 05:00 for these 140 days, with the offset changing on day two."""
    return (day - 1)*DAY - (HOUR if day > 1 else 0)


def run(args, lines=""):
    p = subprocess.run(args, input=lines, capture_output=True, encoding="utf-8", errors="replace", timeout=60)
    if p.returncode:
        raise SystemExit(p.stderr[:1500] or f"{args[0]} failed ({p.returncode})")
    return p.stdout.splitlines()


def flatten(nodes):
    for node in nodes:
        yield node
        yield from flatten(node.get("children", []))


def check(command, language):
    requests = {}

    def add(name, seconds, **kw):
        requests[name] = dict({"now": START + seconds, "time": seconds, "watch": WATCH}, **kw)

    def tap(name, seconds, x, y):
        add(name, seconds, event="tap", x=x, y=y)

    for seed in SEEDS:
        for d in range(1, DAYS + 1):
            add((seed, d), sunrise(d), render=d <= LOOKS, watch=DAILY,
                fresh=d == 1, states={"seed": seed} if d == 1 else {})
        add((seed, "reload"), sunrise(DAYS) + 60, reset=True, render=False, watch=DAILY)

    add("start", 0, fresh=True, states={"seed": 37})
    t = sunrise(2)
    tap("gift1", 1, 280, 114)
    add("ready", 4)
    add("last", t-1)
    add("rollover", t)
    add("pending_reload", t+1, reset=True)
    tap("gift", t+2, 280, 114)
    tap("blocked", t+2.5, 263, 185)
    add("blocked_drag", t+2.7, event="drag", x=150, y=77, dx=15, dy=0)
    add("opening", t+4.5)
    add("opened", t+4.7)
    add("opened_reload", t+5, reset=True)
    tap("browse", t+7, 160, 224)
    tap("locked", t+8, 255, 46)
    tap("pick", t+9, 62, 46)
    add("picked_reload", t+10, reset=True)
    add("next", sunrise(3))
    add("skip5", sunrise(5), reset=True)
    tap("gift5", sunrise(5)+1, 280, 114)
    add("skip9", sunrise(9), reset=True)
    tap("gift9", sunrise(9)+1, 280, 114)
    add("day10", sunrise(10))
    add("day11", sunrise(11), reset=True)
    add("day15", sunrise(15))
    add("before_skip", 0, fresh=True, states={"seed": 37})
    add("skip20", sunrise(20), reset=True)
    add("skip21", sunrise(21))
    add("day22", sunrise(22), reset=True)
    # Upgrading from a complete nine-slot album grants the two new looks on consecutive mornings.
    add("upgrade", sunrise(101), fresh=True, states={
        "known": 9, "unlocked": 9, "revealed": 9, "lastGift": START//DAY, "birth": START//DAY,
    })
    tap("upgrade_gift", sunrise(101)+1, 280, 114)
    add("upgrade_reload", sunrise(101)+5, reset=True)
    add("upgrade_tomorrow", sunrise(102))
    tap("last_gift", sunrise(102)+1, 280, 114)
    add("after_upgrade", sunrise(103), reset=True)
    tap("final_album", sunrise(103)+1, 150, 224)
    tap("final_pick", sunrise(103)+2, 30, 170)
    add("partial", sunrise(7), fresh=True, states={
        "known": 9, "unlocked": 4, "revealed": 4, "lastGift": START//DAY+3, "birth": START//DAY,
    })
    add("v3", sunrise(18), fresh=True, states={
        "seed": 37, "known": 11, "unlocked": 11, "revealed": 11, "lastGift": START//DAY+10, "birth": START//DAY})
    for d in range(18,21):
        tap(("v4",d), sunrise(d)+1,280,114)
        add(("v4next",d), sunrise(d+1),reset=True)
    add("new", 0, fresh=True, states={"seed": 37})
    tap("unbox", 1, 280, 114)
    add("music", 5, music=True)
    add("battery", 6, music=False, battery=10)
    add("charge", 7, charging=True)
    for hours in (5, 8, 12):
        add(hours, hours*HOUR)
    t = 12*HOUR + 1
    tap("menu", t-.25, 263, 185)
    tap("feed", t, 263, 185)
    add("fish", t+.35)
    tap("full", t+2, 263, 185)
    tap("five", t+5, 100, 140)
    add("big", t+5.32)
    tap("play", t+8, 35, 181)
    add("bounce", t+8.4)
    tap("pet", t+12, 160, 76)
    for i in range(3):
        add(f"drag{i}", t+15+i*.1, event="drag", x=135+i*12, y=77, dx=12, dy=1)
    add("end", t+16, event="end")
    tap("boop", t+18, 160, 104)
    tap("nap", t+20, 55, 137)
    add("dream", t+23, event="drag", x=160, y=76, dx=13, dy=0)
    add("rest", t+24, event="end")
    tap("wake", t+26, 55, 137)
    for i in range(4):
        tap(f"sky{i}", t+30+i, 276, 40)
    for i in range(5):
        tap(f"place{i}", t+34+i, 24, 44)
    tap("album", t+38.5, 160, 224)
    tap("close", t+39, 160, 224)
    tap("stats", t+41, 40, 224)
    tap("stats_close", t+42, 80, 170)
    tap("quiet", t+46, 287, 223)
    add("reload", t+50, reset=True)
    tap("again", t+60, 263, 185)
    tap("more", t+60.2, 263, 185)
    add("night", 18*HOUR)
    add("wide", 18*HOUR+1, width=420, height=180, event="tap", x=9, y=50)
    add("small", 18*HOUR+2, width=240, height=180, event="tap", x=72, y=111)
    add("small_day", sunrise(2)+5, event="tap", x=72, y=111)

    add("bedtime", 18*HOUR, fresh=True,width=320,height=240)
    tap("glare", 18*HOUR+1, 110, 77)
    add("glimpse", 18*HOUR+1.5)
    add("sleep_again", 18*HOUR+4.1)
    tap("glare_again", 18*HOUR+5, 184, 64)
    tap("interrupted", 18*HOUR+6, 184, 64)
    add("exhausted", 18*HOUR+12, reset=True)
    add("restored", 18*HOUR+606)
    for i, hours in enumerate([0,6,11,14]):
        for j in range(5):
            at = hours*HOUR+80*j
            add(("meal",i,j), at, event="tap", x=260, y=182, fresh=i+j==0)
            tap(("dish",i,j), at+1, j*64+32, 176)
            add(("bite",i,j), at+1.3)
    tap("list", 16*HOUR, 265,180)
    tap("switch", 16*HOUR+1, 160,222)
    tap("dismiss", 16*HOUR+2, 286,222)
    add("v3partial", sunrise(7), fresh=True, states={
        "known":11, "unlocked":4, "revealed":4, "lastGift":START//DAY+3, "birth":START//DAY})
    add("v3same", sunrise(12), fresh=True, states={
        "known":11, "unlocked":11, "revealed":11, "lastGift":START//DAY+11, "birth":START//DAY})
    add("v3next",sunrise(13),reset=True)
    add("welcome",0,fresh=True,states={
        "known":14,"unlocked":14,"revealed":14,"visits":[3,0,0,0],"latest":[START//DAY-1,0,0,0],"care":[1,1,1]})
    add("lost_routine",sunrise(9),reset=True)
    add("passive", 0, fresh=True)
    add("passive2", sunrise(2), reset=True)
    for i in range(3):
        t = sunrise(i+3)+60
        tap(("m1",i), t, 265,180)
        tap(("m2",i), t+1, 32,180)
        tap(("m3",i), t+2, 265,180)
        add(("m4",i), t+5, reset=True)
    tap("open_mem", t+6, 40,224)
    tap("confirm_mem", t+7, 232,168)
    tap("cancel_mem", t+8, 86,168)
    tap("confirm_again", t+9, 232,168)
    tap("forget", t+10, 232,168)
    add("forgotten", t+11, reset=True)
    add("tie", 0, fresh=True, states={"tastes":[15,4,4,15],"care":[2,1,1,2,1,2]})
    for j in range(10):
        tap(("pet",j), j+1,160,76)
    add("fade", sunrise(10), reset=True)
    tap("restart_routine", sunrise(10)+1,160,76)
    lines = run([*command, language], "".join(json.dumps(v)+"\n" for v in requests.values()))
    results = dict(zip(requests, map(json.loads, lines), strict=True))
    state = {key: value["watch"] for key, value in results.items()}
    images = {}
    for name, frame in results.items():
        if not requests[name].get("render", True):
            continue
        ops = list(flatten(frame["ops"]))
        images[name] = {a[0]: a[1:] for node in ops if node["op"] == "image" for a in [node["args"]]}
        if state[name].get("album"):
            assert images[name], "Empty album"
            continue
        assert any("imgpaw" in src for src in images[name]), name
        if "statusText" in state[name]:
            captions = [node["args"][0] for node in ops if node["op"] == "text"]
            assert state[name]["statusText"] in captions and None not in captions, (name, captions)

    box, lid = "asset:imggiftBox0", "asset:imggiftLid0"
    assert all(box in images[k] and lid in images[k] for k in ("start", "gift1", "blocked", "skip9"))
    assert images["blocked"][lid][1] < images["blocked"][box][1]
    assert all(box not in images[k] for k in ("opened", "day15", "skip20", "day22"))
    assert sum("imgportrait" in key for key in images["browse"]) == 2
    assert not any("imgportrait" in key for key in images["pick"])
    orders = set()
    for seed in SEEDS:
        days = [state[seed, d] for d in range(1, DAYS+1)]
        looks = [s["look"] for s in days]
        orders.add(tuple(looks))
        assert all(sorted(looks[i:i+LOOKS]) == list(range(LOOKS)) for i in range(0, DAYS, LOOKS))
        assert all(a != b for a, b in zip(looks, looks[1:]))
        places = [s["place"] for s in days]
        assert all(sorted(places[i:i+5]) == list(range(5)) for i in range(0, DAYS, 5))
        assert all(a != b for a, b in zip(places, places[1:]))
        for d, s in enumerate(days, 1):
            assert s["total"] == LOOKS and s["day"] == d and s["unlocked"] == min(LOOKS,d), (seed, d, s)
            assert s["pending"] == (d <= LOOKS), (seed, d, s)
            if s["pending"]:
                assert s["lastGift"] == s["dateKey"], (seed, d, s)
        assert state[seed, "reload"] == state[seed, DAYS]
    assert len(orders) == len(SEEDS)
    assert state["start"]["look"] == state["last"]["look"] == state[37, 1]["look"]
    assert state["last"]["day"] == 1 and state["rollover"]["day"] == 2
    assert not state["last"]["pending"]
    for key, day in [("start",1), ("rollover",2), ("pending_reload",2), ("skip5",5), ("skip9",9), ("day10",10), ("day11",11)]:
        s = state[key]
        assert s["pending"] and s["unlocked"] == day and s["lastGift"] == s["dateKey"], (key, s)
        assert s["look"] == state[37, day]["look"], key
    for key in ("gift1", "gift", "gift5", "gift9", "blocked", "blocked_drag", "opening"):
        s = state[key]
        assert s["act"] == "gift" and s["active"] and not s["pending"], (key, s)
        assert s["revealed"] == s["unlocked"] and s["meals"] == s["pets"] == 0, key
        assert s["visibleCount"] == s["unlocked"], key
    for key in ("opened", "opened_reload"):
        s = state[key]
        assert not s["active"] and not s["pending"] and s["revealed"] == 2, key
    for key, day in [("day15",15), ("skip20",20), ("skip21",21), ("day22",22)]:
        s = state[key]
        assert s["day"] == day and s["unlocked"] == LOOKS and not s["pending"], (key, s)
        assert s["look"] == state[37, day]["look"], key
    assert state["pending_reload"]["visibleCount"] == 1
    assert state["locked"]["act"] == "locked" and state["locked"]["album"]
    assert state["pick"]["act"] == "choose" and not state["pick"]["album"]
    assert state["pick"]["look"] == state["picked_reload"]["look"] == state["start"]["look"]
    assert state["next"]["look"] == state[37, 3]["look"]
    upgrade = state["upgrade"]
    assert upgrade["known"] == LOOKS and upgrade["unlocked"] == 10 and upgrade["visibleCount"] == 9
    assert upgrade["lastGift"] == upgrade["dateKey"] and upgrade["pending"]
    for key in ("upgrade_gift", "upgrade_reload", "last_gift", "after_upgrade"):
        assert state[key]["deck"][:9] == upgrade["firstNine"]
        assert state[key]["pending"] == (key == "after_upgrade")
    assert state["v3"]["deck"][:11] == state["v3"]["firstEleven"]
    assert {state["v4",d]["look"] for d in range(18,21)} == {11,12,13}
    for d in range(18,21):
        assert state["v4",d]["deck"] == state["v4next",d]["deck"] == state["v3"]["deck"]
        assert state["v4next",d]["pending"] == (d<20)
    assert state["v3partial"]["deck"][:11] == state["v3partial"]["firstEleven"]
    assert state["v3partial"]["unlocked"] == 7
    assert not state["v3same"]["pending"] and state["v3next"]["pending"]
    assert state["v3same"]["deck"] == state["v3next"]["deck"]
    assert state["welcome"]["greeting"] and not state["lost_routine"]["familiar"]
    assert state["passive2"]["visits"] == [0]*4
    for i in range(3):
        meal=state["m4",i]
        assert meal["visits"] == [i+1,0,0,0] and meal["familiar"] == (i==2)
        assert meal["tastes"] == [0]*(i+1) and meal["favorite"] == (0 if i else -1)
        assert meal["trait"] == (3 if i==2 else 0) and meal["bond"] == [3,6,10][i], meal
    assert state["confirm_mem"]["confirming"] and state["open_mem"]["journal"]
    assert not state["cancel_mem"]["confirming"] and state["cancel_mem"]["favorite"] == 0
    erased=state["forgotten"]
    assert erased["trait"] == 0 and erased["favorite"] == -1 and erased["visits"] == erased["latest"] == [0]*4
    assert all(erased[k] == meal[k] for k in ("deck","unlocked","bond","meals"))
    assert state["tie"]["trait"] == 2 and state["tie"]["favorite"] == 15
    assert state["pet",9]["care"] == [1]*8 and state["pet",9]["trait"] == 1
    assert state["restart_routine"]["visits"] == [1,0,0,0]
    assert {upgrade["look"], state["upgrade_tomorrow"]["look"]} == {9,10}
    assert state["upgrade_tomorrow"]["pending"] and state["after_upgrade"]["revealed"] == 11
    assert state["final_pick"]["look"] == upgrade["deck"][10]
    assert state["partial"]["unlocked"] == 7 and state["partial"]["deck"][:9] == state["partial"]["firstNine"]
    assert state["glare"]["act"] == "peek" and state["glare_again"]["act"] == "peek"
    assert {"asset:imgeye2","asset:imgeye8"} <= images["glimpse"].keys()
    assert state["sleep_again"]["mood"] == "sleep" and not state["sleep_again"]["active"]
    assert state["interrupted"]["act"] == "rouse" and state["exhausted"]["mood"] == "drained"
    assert state["restored"]["mood"] == "calm"
    for i in range(4):
        for j in range(5):
            menu = state["meal",i,j]
            served = state["dish",i,j]
            assert menu["tray"] and menu["mealtime"] == menu["course"] == i
            assert not served["tray"] and served["dishId"] == 5*i+j and served["meals"] == 5*i+j+1
            assert f"asset:imgfood{5*i+j}" in images["bite",i,j]
    assert state["switch"]["course"] == 0 and not state["dismiss"]["tray"]
    assert state["start"]["dayText"] == ("Día 1" if language == "es" else "Day 1")
    assert state["ready"]["statusText"] == state["charge"]["statusText"] == "Meimei"
    for name, mood in [(5,"hungry"), (8,"sad"), (12,"angry"), ("music","dance"), ("battery","tired"),
                       ("charge","calm"), ("night","sleep"), ("nap","sleep"), ("wake","calm")]:
        assert state[name]["mood"] == mood, (name, state[name]["mood"])
    for action in "feed full five play pet boop nap dream wake stats".split():
        assert state[action]["act"] == action, (action, state[action]["act"])
    assert state["full"]["meals"] == 1 and state["more"]["meals"] == 2
    assert "asset:imgfood14" in images["fish"]
    paw = next(k for k in images["five"] if "imgpaw" in k)
    assert images["big"][paw][2] > images["five"][paw][2]
    assert images["play"]["asset:imgball0"] != images["bounce"]["asset:imgball0"]
    assert state["drag2"]["pets"] == 2 and state["drag2"]["held"] and not state["end"]["held"]
    assert [state[f"sky{i}"]["sky"] for i in range(4)] == [1, 2, 3, 0]
    assert [state[f"sky{i}"]["weather"] for i in range(3)] == [1, 2, 3]
    assert len({state[f"place{i}"]["place"] for i in range(5)}) == 5
    for i in range(4):
        assert state[f"sky{i}"]["place"] == state["wake"]["place"]
    for i in range(5):
        for key in ("day", "look", "weather"):
            assert state[f"place{i}"][key] == state["sky3"][key], key
    assert state["album"]["album"] and not state["close"]["album"]
    assert state["reload"]["quiet"] and results["reload"]["fps"] == 4
    for key in ("pets", "plays", "meals", "fives", "fed", "bond", "look"):
        assert state["reload"][key] == state["quiet"][key], key
    assert state["wide"]["sky"] == 0 and state["small"]["act"] == "peek" and state["small_day"]["fives"] == 2
    print(f"{language}: {len(results)} samples passed, including {DAYS*len(SEEDS)} daily looks, gifts and local 05:00 across DST.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    jar = str(Path(sys.argv[1]).resolve(strict=True))
    with TemporaryDirectory() as classes:
        run(["javac", "-encoding", "UTF-8", "-cp", jar, "-d", classes, HERE / "MeiSmoke.java"])
        for locale in ("es", "en"):
            check(["java", "-Duser.timezone=America/New_York", "-cp", jar + os.pathsep + classes,
                   "MeiSmoke", WIDGET], locale)
