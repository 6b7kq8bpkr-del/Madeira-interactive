"""Kontrola po 9:20. Tylko publiczne pliki Pages, bez skanowania cen."""
from datetime import datetime, date, time, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import os
import subprocess
import sys
import time as clock

ZONE = ZoneInfo("Europe/Warsaw")
ROOT = Path(__file__).resolve().parents[2] / "uco"
URL = "https://6b7kq8bpkr-del.github.io/Madeira-interactive/rocznica-2027/uco/"
END = date(2027, 8, 31)


def validate(now, files, sha):
    expected = now.date() - timedelta(days=now.time() < time(9, 20))
    report = json.loads(files["loty.json"])["raport"]
    promo = json.loads(files["promocje.json"])
    checked = datetime.fromisoformat(report["sprawdzono"].replace("Z", "+00:00"))
    if checked.tzinfo is None or checked > now:
        raise ValueError("Brak strefy czasowej lub raport z przyszłości")
    local = checked.astimezone(ZONE)
    if local.date().isoformat() != report["data"] or local.date() < expected or local.time() < time(9):
        raise ValueError("Brak raportu po porannym skanie z " + str(expected))
    if promo["zaktualizowano"] != report["data"]:
        raise ValueError("Niezgodne daty promocji i lotów")
    if json.loads(files["wersja.json"])["sha"] != sha:
        raise ValueError("Strona ma inną wersję niż " + sha)
    for name in ("loty.json", "promocje.json", "index.html"):
        if files[name] != (ROOT / name).read_bytes():
            raise ValueError("Treść na Pages różni się od main: " + name)


def main():
    now = datetime.now(ZONE)
    if now.date() > END or json.loads((ROOT / "loty.json").read_bytes()).get("monitoringZakonczony") is True:
        return
    sha = os.environ["GITHUB_SHA"]
    for attempt in range(3):
        try:
            files = {f: subprocess.check_output(["curl", "-fsSL", "--compressed", "--max-time", "14",
                     URL + f + "?v=" + sha + "-" + str(clock.time_ns())])
                     for f in ("wersja.json", "loty.json", "promocje.json", "index.html")}
            validate(now, files, sha)
            print("Potwierdzono publikację", sha, now.isoformat())
            return
        except (ValueError, KeyError, TypeError, subprocess.CalledProcessError) as error:
            if attempt == 2:
                sys.exit("::error::Nie potwierdzono publikacji. " + str(error))
            clock.sleep(20)


if __name__ == "__main__":
    main()
