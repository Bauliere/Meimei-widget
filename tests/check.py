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
WATCH = "day look mood dayText statusText active act meals pets plays fives fed bond weather sky held quiet".split()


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

    for seed in (37, 1842, 35167):
        for i in range(100):
            add((seed, i), i*DAY - (HOUR if i else 0), render=i < 5,
                watch=["day", "look", "seed"], fresh=i == 0, states={"seed": seed} if i == 0 else {})
        add((seed, "reload"), 99*DAY - HOUR, reset=True, render=False, watch=["day", "look", "seed"])

    add("start", 0, fresh=True, states={"seed": 37})
    add("last", 23*HOUR - 1)
    add("rollover", 23*HOUR)
    add("new", 0, fresh=True, states={"seed": 37})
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
    tap("nap", t+20, 55, 137)
    tap("dream", t+23, 160, 76)
    tap("wake", t+26, 55, 137)
    for i in range(4):
        tap(f"sky{i}", t+30+i, 275, 41)
    tap("stats", t+41, 119, 223)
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
        assert any("imgpaw" in src for src in images[name]), name
        if "statusText" in state[name]:
            captions = [node["args"][0] for node in ops if node["op"] == "text"]
            assert state[name]["statusText"] in captions and None not in captions, (name, captions)

    orders = set()
    for seed in (37, 1842, 35167):
        looks = [state[seed, i]["look"] for i in range(100)]
        orders.add(tuple(looks))
        assert all(sorted(looks[i:i+5]) == list(range(5)) for i in range(0, 100, 5))
        assert all(looks[i] != looks[i-1] for i in range(1, 100))
        assert all(state[seed, i]["day"] == i+1 for i in range(100))
        assert state[seed, "reload"] == state[seed, 99]
    assert len(orders) == 3
    assert state["start"]["look"] == state["last"]["look"] == state[37, 0]["look"]
    assert state["last"]["day"] == 1 and state["rollover"]["day"] == 2
    assert state["start"]["dayText"] == ("Día 1" if language == "es" else "Day 1")
    for name, mood in [(5,"hungry"), (8,"sad"), (12,"angry"), ("music","dance"), ("battery","tired"),
                       ("charge","calm"), ("night","sleep"), ("nap","sleep"), ("wake","calm")]:
        assert state[name]["mood"] == mood, (name, state[name]["mood"])
    for action in "feed full five play pet nap dream wake stats".split():
        assert state[action]["act"] == action, (action, state[action]["act"])
    assert state["full"]["meals"] == 1 and state["more"]["meals"] == 2
    assert "asset:imgfish0" in images["fish"]
    paw = next(k for k in images["five"] if "imgpaw" in k)
    assert images["big"][paw][2] > images["five"][paw][2]
    assert images["play"]["asset:imgball0"] != images["bounce"]["asset:imgball0"]
    assert state["drag2"]["pets"] == 2 and state["drag2"]["held"] and not state["end"]["held"]
    assert [state[f"sky{i}"]["sky"] for i in range(4)] == [1, 2, 3, 0]
    assert [state[f"sky{i}"]["weather"] for i in range(3)] == [1, 2, 3]
    assert state["reload"]["quiet"] and results["reload"]["fps"] == 4
    for key in ("pets", "plays", "meals", "fives", "fed", "bond", "look"):
        assert state["reload"][key] == state["quiet"][key], key
    assert state["wide"]["sky"] == 0 and state["small"]["fives"] == 2
    print(f"{language}: {len(results)} samples passed, including 300 daily looks and the 05:00 DST rollover.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    jar = str(Path(sys.argv[1]).resolve(strict=True))
    with TemporaryDirectory() as classes:
        run(["javac", "-encoding", "UTF-8", "-cp", jar, "-d", classes, HERE / "MeiSmoke.java"])
        for locale in ("es", "en"):
            check(["java", "-Duser.timezone=America/New_York", "-cp", jar + os.pathsep + classes,
                   "MeiSmoke", WIDGET], locale)
