#!/usr/bin/python3
"""Validate and build DOPE iSOUL (isoulfan.github.io) living spark archive.

Usage:
  python3 scripts/publish_issue.py --check
  python3 scripts/publish_issue.py --build
  python3 scripts/publish_issue.py --publish -m "Add Issue 02 sparks"
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPARKS = ROOT / "src/data/sparks.json"

BANNED_STRINGS = [
    "—", "–",
    "15680440800", "求职意向", "最佳导师", "优秀员工", "价值观之星", "最佳员工",
    "4000万", "3200万", "2000万", "300万", "扭亏为盈", "年营收",
    "破浪", "沧海", "mnemosyne", "青峰", "单绿光波导", "MemoMind One",
    "退休", "第二人生", "水冷", "护腰", "右胯", "豆豆", "Kato", "KATO", "kato",
    "12月20", "12 月 20", "年底回顾", "黄浩", "邓正林", "保诚", "汇丰",
    "不写死板简历", "不放履历表", "持续更新", "持续上新", "凑字数",
    "晚霞", "睡午觉", "拉窗帘",
]


def validate():
    data = json.loads(SPARKS.read_text(encoding="utf-8"))
    raw = SPARKS.read_text(encoding="utf-8")
    hits = [b for b in BANNED_STRINGS if b in raw]
    if hits:
        print(f"FAIL: banned/sensitive tokens found in sparks.json: {hits}", file=sys.stderr)
        return False

    cat_ids = {c["id"] for c in data.get("categories", [])}
    issue_nos = {i["no"] for i in data.get("issues", [])}
    seen_ids = set()
    for e in data.get("entries", []):
        for req in ("id", "num", "issue", "category", "tag", "date", "layout", "title", "quote", "note"):
            if not e.get(req):
                print(f"FAIL: entry missing {req}: {e}", file=sys.stderr)
                return False
        if e["id"] in seen_ids:
            print(f"FAIL: duplicate id {e['id']}", file=sys.stderr)
            return False
        seen_ids.add(e["id"])
        if e["category"] not in cat_ids:
            print(f"FAIL: unknown category {e['category']}", file=sys.stderr)
            return False
        if e["issue"] not in issue_nos:
            print(f"FAIL: unknown issue {e['issue']}", file=sys.stderr)
            return False

    print(f"OK: {len(data['issues'])} issue(s), {len(data['entries'])} spark(s), 0 leaks, 0 em-dashes.")
    return True


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--check", action="store_true")
    p.add_argument("--build", action="store_true")
    p.add_argument("--publish", action="store_true")
    p.add_argument("-m", "--message", default="Update DOPE iSOUL sparks")
    args = p.parse_args()

    if not validate():
        return 1
    if args.build or args.publish:
        subprocess.run(["npm", "run", "build"], cwd=ROOT, check=True)
    if args.publish:
        subprocess.run(["git", "add", "-A"], cwd=ROOT, check=True)
        subprocess.run(["git", "commit", "-m", args.message], cwd=ROOT, check=True)
        subprocess.run(["git", "push", "origin", "main"], cwd=ROOT, check=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
