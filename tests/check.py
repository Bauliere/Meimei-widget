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
LOOKS, DAYS = 9, 108
SEEDS = (37, 1842, 35167)
DAILY = "day dateKey look seed total unlocked pending lastGift revealed known place".split()
WATCH = DAILY + "mood dayText statusText active act meals pets plays fives fed bond weather sky held quiet album visibleCount".split()


def sunrise(day):
    """Local 05:00 for these 108 days, with the offset changing on day two."""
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
    add("before_skip", 0, fresh=True, states={"seed": 37})
    add("skip20", sunrise(20), reset=True)
    add("skip21", sunrise(21))
    add("day22", sunrise(22), reset=True)
    # Upgrading from eight known looks should earn one new gift today.
    add("upgrade", sunrise(101), fresh=True, states={
        "known": 8, "unlocked": 8, "revealed": 8, "lastGift": START//DAY, "birth": START//DAY,
    })
    tap("upgrade_gift", sunrise(101)+1, 280, 114)
    add("upgrade_reload", sunrise(101)+5, reset=True)
    add("upgrade_tomorrow", sunrise(102))
    add("new", 0, fresh=True, states={"seed": 37})
    tap("unbox", 1, 280, 114)
    add("music", 5, music=True)
    add("battery", 6, music=False, battery=10)
    add("charge", 7, charging=True)
    for hours in (5, 8, 12):
        add(hours, hours*HOUR)
    t = 12*HOUR + 1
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
    tap("dream", t+23, 160, 76)
    tap("wake", t+26, 55, 137)
    for i in range(4):
        tap(f"sky{i}", t+30+i, 276, 40)
    for i in range(3):
        tap(f"place{i}", t+34+i, 24, 44)
    tap("album", t+37, 160, 224)
    tap("close", t+39, 160, 224)
    tap("stats", t+41, 40, 224)
    tap("quiet", t+46, 287, 223)
    add("reload", t+50, reset=True)
    tap("more", t+60, 263, 185)
    add("night", 18*HOUR)
    add("wide", 18*HOUR+1, width=420, height=180, event="tap", x=9, y=50)
    add("small", 18*HOUR+2, width=240, height=180, event="tap", x=72, y=111)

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
    assert all(box not in images[k] for k in ("opened", "day10", "day11", "skip20", "day22"))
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
        assert all(sorted(places[i:i+3]) == [0, 1, 2] for i in range(0, DAYS, 3))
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
    for key, day in [("start",1), ("rollover",2), ("pending_reload",2), ("skip5",5), ("skip9",9)]:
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
    for key, day in [("day10",10), ("day11",11), ("skip20",20), ("skip21",21), ("day22",22)]:
        s = state[key]
        assert s["day"] == day and s["unlocked"] == LOOKS and not s["pending"], (key, s)
        assert s["look"] == state[37, day]["look"], key
    assert state["pending_reload"]["visibleCount"] == 1
    assert state["locked"]["act"] == "locked" and state["locked"]["album"]
    assert state["pick"]["act"] == "choose" and not state["pick"]["album"]
    assert state["pick"]["look"] == state["picked_reload"]["look"] == state["start"]["look"]
    assert state["next"]["look"] == state[37, 3]["look"]
    upgrade = state["upgrade"]
    assert upgrade["known"] == upgrade["unlocked"] == LOOKS and upgrade["visibleCount"] == 8
    assert upgrade["lastGift"] == upgrade["dateKey"] and upgrade["pending"]
    for key in ("upgrade_gift", "upgrade_reload", "upgrade_tomorrow"):
        assert state[key]["revealed"] == LOOKS and not state[key]["pending"], key
    assert state["start"]["dayText"] == ("Día 1" if language == "es" else "Day 1")
    assert state["ready"]["statusText"] == state["charge"]["statusText"] == "Meimei"
    for name, mood in [(5,"hungry"), (8,"sad"), (12,"angry"), ("music","dance"), ("battery","tired"),
                       ("charge","calm"), ("night","sleep"), ("nap","sleep"), ("wake","calm")]:
        assert state[name]["mood"] == mood, (name, state[name]["mood"])
    for action in "feed full five play pet boop nap dream wake stats".split():
        assert state[action]["act"] == action, (action, state[action]["act"])
    assert state["full"]["meals"] == 1 and state["more"]["meals"] == 2
    assert "asset:imgfish0" in images["fish"]
    paw = next(k for k in images["five"] if "imgpaw" in k)
    assert images["big"][paw][2] > images["five"][paw][2]
    assert images["play"]["asset:imgball0"] != images["bounce"]["asset:imgball0"]
    assert state["drag2"]["pets"] == 2 and state["drag2"]["held"] and not state["end"]["held"]
    assert [state[f"sky{i}"]["sky"] for i in range(4)] == [1, 2, 3, 0]
    assert [state[f"sky{i}"]["weather"] for i in range(3)] == [1, 2, 3]
    assert len({state[f"place{i}"]["place"] for i in range(3)}) == 3
    for i in range(4):
        assert state[f"sky{i}"]["place"] == state["wake"]["place"]
    for i in range(3):
        for key in ("day", "look", "weather"):
            assert state[f"place{i}"][key] == state["sky3"][key], key
    assert state["album"]["album"] and not state["close"]["album"]
    assert state["reload"]["quiet"] and results["reload"]["fps"] == 4
    for key in ("pets", "plays", "meals", "fives", "fed", "bond", "look"):
        assert state["reload"][key] == state["quiet"][key], key
    assert state["wide"]["sky"] == 0 and state["small"]["fives"] == 2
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
