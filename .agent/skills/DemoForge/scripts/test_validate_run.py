"""Unit tests for DemoForge's standard-library run validator."""
import tempfile
import unittest
from pathlib import Path

from validate_run import parse_plan, validate_delivery


VALID_PLAN = """# DemoForge Plan: Sample
## Format: landscape — 1920x1080
## Duration: 18s
### Scene 1 — Hook — 3s
### Scene 2 — Product — 7s
### Scene 3 — Highlights — 5s
### Scene 4 — Outro — 3s
"""


class PlanValidationTests(unittest.TestCase):
    def write_plan(self, root: Path, content: str = VALID_PLAN) -> Path:
        path = root / "demoforge-plan.md"
        path.write_text(content, encoding="utf-8")
        return path

    def test_accepts_matching_storyboard_and_export_profile(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = parse_plan(self.write_plan(Path(tmp)))
        self.assertEqual(result["errors"], [])
        self.assertEqual(result["scene_total_seconds"], 18)
        self.assertEqual(result["dimensions"], [1920, 1080])

    def test_rejects_scene_duration_mismatch(self):
        plan = VALID_PLAN.replace("Scene 4 — Outro — 3s", "Scene 4 — Outro — 2s")
        with tempfile.TemporaryDirectory() as tmp:
            result = parse_plan(self.write_plan(Path(tmp), plan))
        self.assertTrue(any("Storyboard totals" in error for error in result["errors"]))

    def test_rejects_wrong_dimensions_for_format(self):
        plan = VALID_PLAN.replace("1920x1080", "1280x720")
        with tempfile.TemporaryDirectory() as tmp:
            result = parse_plan(self.write_plan(Path(tmp), plan))
        self.assertTrue(any("dimensions must be" in error for error in result["errors"]))

    def test_custom_duration_requires_explicit_allowance(self):
        plan = VALID_PLAN.replace("Duration: 18s", "Duration: 30s").replace("3s\n### Scene 2", "15s\n### Scene 2").replace("7s\n### Scene 3", "7s\n### Scene 3")
        with tempfile.TemporaryDirectory() as tmp:
            path = self.write_plan(Path(tmp), plan)
            blocked = parse_plan(path)
            allowed = parse_plan(path, allow_custom_duration=True)
        self.assertTrue(any("outside the default" in error for error in blocked["errors"]))
        self.assertFalse(any("outside the default" in error for error in allowed["errors"]))

    def test_missing_plan_raises_clear_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(ValueError, "Plan not found"):
                parse_plan(Path(tmp) / "missing.md")


class DeliveryValidationTests(unittest.TestCase):
    def test_requires_nonempty_mp4_poster_and_caption(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name in ("demoforge.mp4", "demoforge.jpg", "share-copy.txt"):
                (root / name).write_bytes(b"test")
            result = validate_delivery(root, require_rendered=True)
            self.assertEqual(result["errors"], [])

    def test_detects_missing_or_empty_deliverables(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "demoforge.mp4").write_bytes(b"video")
            (root / "demoforge.jpg").write_bytes(b"")
            result = validate_delivery(root, require_rendered=True)
            self.assertEqual(len(result["errors"]), 2)
            self.assertTrue(any("demoforge.jpg" in error for error in result["errors"]))
            self.assertTrue(any("share-copy.txt" in error for error in result["errors"]))


if __name__ == "__main__":
    unittest.main()
