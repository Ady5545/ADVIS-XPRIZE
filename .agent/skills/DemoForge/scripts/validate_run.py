#!/usr/bin/env python3
"""Dependency-free deterministic DemoForge plan and delivery checks.

Usage:
  python validate_run.py --plan demoforge-plan.md
  python validate_run.py --plan demoforge-plan.md --output-dir . --require-rendered
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

SCENE_RE = re.compile(r"^###\s+Scene\s+\d+.*?—\s*([0-9]+(?:\.[0-9]+)?)\s*s\s*$", re.IGNORECASE)
DURATION_RE = re.compile(r"^##\s*Duration:\s*([0-9]+(?:\.[0-9]+)?)\s*(?:s|sec(?:onds?)?)\b", re.IGNORECASE)
FORMAT_RE = re.compile(r"^##\s*Format:\s*(landscape|vertical|square)\s*—\s*(\d+)\s*x\s*(\d+)\s*$", re.IGNORECASE)
EXPECTED_DIMENSIONS = {"landscape": (1920, 1080), "vertical": (1080, 1920), "square": (1080, 1080)}
DELIVERABLES = ("demoforge.mp4", "demoforge.jpg", "share-copy.txt")


def parse_plan(path: Path, allow_custom_duration: bool = False) -> dict:
    if not path.is_file():
        raise ValueError(f"Plan not found: {path}")
    text = path.read_text(encoding="utf-8")
    scenes = [float(match.group(1)) for line in text.splitlines() if (match := SCENE_RE.match(line.strip()))]
    duration_match = next((match for line in text.splitlines() if (match := DURATION_RE.match(line.strip()))), None)
    format_match = next((match for line in text.splitlines() if (match := FORMAT_RE.match(line.strip()))), None)
    errors: list[str] = []

    if not scenes:
        errors.append("No storyboard scenes found (expected '### Scene 1 — Hook — 3s').")
    if duration_match is None:
        errors.append("Missing '## Duration: <seconds>s' target.")
    if format_match is None:
        errors.append("Missing supported format line: '## Format: landscape — 1920x1080' (or vertical/square).")

    target = float(duration_match.group(1)) if duration_match else None
    scene_total = round(sum(scenes), 3)
    if target is not None:
        if abs(scene_total - target) > 0.05:
            errors.append(f"Storyboard totals {scene_total:g}s but plan target is {target:g}s (tolerance 0.05s).")
        if not allow_custom_duration and not 15 <= target <= 25:
            errors.append(f"Target duration {target:g}s is outside the default 15–25s range. Pass --allow-custom-duration only for a user-requested duration.")

    format_name = None
    dimensions = None
    if format_match:
        format_name = format_match.group(1).lower()
        dimensions = (int(format_match.group(2)), int(format_match.group(3)))
        expected = EXPECTED_DIMENSIONS[format_name]
        if dimensions != expected:
            errors.append(f"{format_name} dimensions must be {expected[0]}x{expected[1]}, got {dimensions[0]}x{dimensions[1]}.")

    return {
        "plan": str(path),
        "target_duration_seconds": target,
        "scene_durations_seconds": scenes,
        "scene_total_seconds": scene_total,
        "format": format_name,
        "dimensions": list(dimensions) if dimensions else None,
        "errors": errors,
    }


def validate_delivery(output_dir: Path, require_rendered: bool = False) -> dict:
    result = {"output_dir": str(output_dir), "files": {}, "errors": []}
    if not require_rendered:
        return result
    for name in DELIVERABLES:
        path = output_dir / name
        size = path.stat().st_size if path.is_file() else 0
        result["files"][name] = {"exists": path.is_file(), "size_bytes": size}
        if size <= 0:
            result["errors"].append(f"Required deliverable missing or empty: {name}")

    video = output_dir / "demoforge.mp4"
    ffprobe = shutil.which("ffprobe")
    if video.is_file() and video.stat().st_size > 0 and ffprobe:
        command = [ffprobe, "-v", "error", "-select_streams", "v:0",
                   "-show_entries", "stream=codec_type,width,height",
                   "-show_entries", "format=duration,format_name", "-of", "json", str(video)]
        try:
            proc = subprocess.run(command, check=True, capture_output=True, text=True, timeout=30)
            metadata = json.loads(proc.stdout)
            streams = metadata.get("streams", [])
            if not streams or streams[0].get("codec_type") != "video":
                result["errors"].append("demoforge.mp4 has no readable video stream.")
            result["video_metadata"] = metadata
        except (subprocess.SubprocessError, json.JSONDecodeError) as exc:
            result["errors"].append(f"ffprobe could not verify demoforge.mp4: {exc}")
    elif video.is_file() and video.stat().st_size > 0:
        result["ffprobe"] = "not installed; skipped stream metadata check"
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", type=Path, required=True, help="Path to demoforge-plan.md")
    parser.add_argument("--output-dir", type=Path, default=Path("."), help="Delivery directory (default: current directory)")
    parser.add_argument("--require-rendered", action="store_true", help="Require non-empty MP4, poster and share copy; inspect MP4 with ffprobe when available")
    parser.add_argument("--allow-custom-duration", action="store_true", help="Permit an out-of-range duration only when explicitly requested by the user")
    args = parser.parse_args()

    try:
        plan_result = parse_plan(args.plan, allow_custom_duration=args.allow_custom_duration)
    except (OSError, ValueError) as exc:
        print(json.dumps({"ok": False, "errors": [str(exc)]}, indent=2))
        return 2

    delivery_result = validate_delivery(args.output_dir, args.require_rendered)
    result = {"ok": not (plan_result["errors"] or delivery_result["errors"]), "plan": plan_result, "delivery": delivery_result}
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
