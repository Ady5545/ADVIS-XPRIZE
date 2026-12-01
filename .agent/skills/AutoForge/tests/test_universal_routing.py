from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[4]
SKILLS_ROOT = ROOT / ".agent" / "skills"
AUTOFORGE_PATH = SKILLS_ROOT / "AutoForge" / "SKILL.md"

# These are the current DevForge-managed skill roots. ADVIS-only helpers are
# intentionally outside this set and are checked separately below.
DEVFORGE_SKILL_ROOTS = (
    "AgentForge", "AnimForge", "AutoForge", "DemoForge", "QualityForge",
    "REAForge", "RankForge", "RustForge", "UIForge", "VoiceForge",
    "ask-sonner", "brandkit-gen", "diagnosing-superpowers", "doc-audit-sync",
    "fleet-auditor", "gravitas", "imagegen-frontend", "media-use",
    "project-intelligence", "resume-checkpoint", "screenshot-driven-ui",
    "using-superpowers", "write-swift", "writing-skills",
)
ADVIS_ONLY_ENTRYPOINTS = (
    "AutoForge/brainstorming/SKILL.md",
    "AutoForge/precontext/SKILL.md",
    "AutoForge/verification-before-completion/SKILL.md",
    "AutoForge/writing-plans/SKILL.md",
    "UIForge/emil-design-eng/SKILL.md",
)
MIXED_ENDING_REPAIRS = (
    ".agent/skills/ask-sonner/SKILL.md",
    ".agent/skills/brandkit-gen/SKILL.md",
    ".agent/skills/gravitas/SKILL.md",
    ".agent/skills/imagegen-frontend/SKILL.md",
    ".agent/skills/project-intelligence/SKILL.md",
    ".agent/skills/write-swift/SKILL.md",
    ".agent/skills/writing-skills/SKILL.md",
)


def devforge_entrypoints():
    paths = []
    for root in DEVFORGE_SKILL_ROOTS:
        paths.extend((SKILLS_ROOT / root).rglob("SKILL.md"))
    excluded = {SKILLS_ROOT / path for path in ADVIS_ONLY_ENTRYPOINTS}
    return sorted(path for path in paths if path not in excluded)


class ADVISDevForgeSyncTests(unittest.TestCase):
    def setUp(self):
        self.autoforge = AUTOFORGE_PATH.read_text(encoding="utf-8")

    def test_all_synchronized_devforge_entrypoints_handoff_to_autoforge(self):
        entrypoints = devforge_entrypoints()
        self.assertEqual(len(entrypoints), 104, "Refresh this pinned inventory when DevForge is synchronized again.")

        for path in entrypoints:
            with self.subTest(skill=path.relative_to(SKILLS_ROOT)):
                content = path.read_text(encoding="utf-8")
                self.assertIn("## DevForge Orchestration (Mandatory)", content)
                self.assertTrue(
                    "invoke the `AutoForge` skill first" in content
                    or "route through `AutoForge` once" in content,
                    "Direct invocation must route through AutoForge exactly once.",
                )
                self.assertTrue(
                    "do not re-enter AutoForge" in content
                    or "continue without re-entering AutoForge" in content,
                    "An active AutoForge workflow must not recurse.",
                )
                self.assertIn("AgentForge", content)

    def test_autoforge_is_the_non_recursive_universal_entrypoint(self):
        self.assertIn("## Universal entry contract", self.autoforge)
        self.assertIn("## Universal routing matrix", self.autoforge)
        self.assertIn("Do not recurse", self.autoforge)
        self.assertIn("Every directly invoked DevForge skill", self.autoforge)
        self.assertNotIn("autonomous-development/precontext/SKILL.md", self.autoforge)

    def test_project_precontext_is_integrated_inline(self):
        required_sections = (
            "### Project precontext: mandatory orientation before development",
            "#### 1. Codebase Knowledge Graph Orientation",
            "#### 2. Primary Required Reading",
            "#### 3. Domain-Specific Reading",
            "#### 4. Universal Pre-Modification Checklist",
            "#### 5. Token Optimization & Context Efficiency Protocol",
        )
        for section in required_sections:
            with self.subTest(section=section):
                self.assertIn(section, self.autoforge)

        for invariant in (
            "codebase-memory-mcp", "get_architecture", "search_graph",
            "trace_path", "get_code_snippet", "check_index_coverage",
            "query_graph", "RULES.md", "DECISIONS.md", "DATA_MODEL.md",
            "firestore.rules", "fewest tokens",
        ):
            with self.subTest(invariant=invariant):
                self.assertIn(invariant, self.autoforge)

        for invariant in (
            "check whether",
            "If both are available",
            "use focused repository reads and search instead",
            "If `codebase-memory-mcp` is available and the project index is current",
        ):
            with self.subTest(invariant=invariant):
                self.assertIn(invariant, self.autoforge)

        self.assertNotIn(".agent/skills/AutoForge/precontext/SKILL.md", self.autoforge)

    def test_adhd_interaction_defaults_are_integrated_inline(self):
        required_contract = (
            "## ADHD-aware interaction defaults (always active)",
            "Apply these rules to **every AutoForge interaction by default**",
            "No slash command, opt-in, or activation step is required",
            "keep them active across turns and topic changes",
            "resume these defaults on the next response",
            "Design assumptions",
            "Working memory is limited",
            "Lead with the next action",
            "Number multi-step work",
            "Restate current state",
            "task or plan tracker",
            "Use grounded time estimates",
            "Cap displayed lists at five items per group",
            "higher-priority instruction",
            "Pre-send check",
            "ayghri/i-have-adhd",
        )
        for invariant in required_contract:
            with self.subTest(invariant=invariant):
                self.assertIn(invariant, self.autoforge)

    def test_specialist_and_non_development_routes_are_explicit(self):
        for route in (
            "UIForge", "AnimForge", "DemoForge", "RankForge", "VoiceForge",
            "QualityForge", "REAForge", "RustForge", "writing-skills",
            "diagnosing-superpowers", "project-intelligence", "doc-audit-sync",
            "write-swift", "imagegen-frontend", "brandkit-gen", "media-use",
            "screenshot-driven-ui", "ask-sonner", "AgentForge",
        ):
            with self.subTest(route=route):
                self.assertIn(route, self.autoforge)

    def test_agentforge_is_conditional_on_actual_subagent_dispatch(self):
        self.assertIn("AgentForge", self.autoforge)
        agentforge = (SKILLS_ROOT / "AgentForge" / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("AutoForge", agentforge)
        self.assertTrue(
            "Activate only after AutoForge has selected real subagent dispatch" in agentforge
            or "one or more subagents will actually be dispatched" in agentforge
        )

    def test_skill_authoring_and_session_diagnosis_bypass_software_precontext(self):
        self.assertIn("do not run software precontext", self.autoforge)
        self.assertIn("strict read-only boundary", self.autoforge)
        self.assertIn("Do not run this procedure for pure writing", self.autoforge)

    def test_upstream_source_snapshots_do_not_receive_devforge_routing(self):
        snapshots = list(SKILLS_ROOT.rglob("*UPSTREAM-SKILL.md"))
        snapshots += list(SKILLS_ROOT.rglob("*SOURCE-SKILL.md"))
        for path in snapshots:
            with self.subTest(snapshot=path.relative_to(SKILLS_ROOT)):
                content = path.read_text(encoding="utf-8")
                self.assertNotIn("## DevForge Orchestration (Mandatory)", content)

    def test_advis_specific_skills_and_product_guidance_are_preserved(self):
        self.assertTrue((ROOT / "AGENTS.md").is_file())
        self.assertTrue((ROOT / ".agent/rules/frontend-creation-workflows.md").is_file())
        self.assertTrue((ROOT / ".agent/rules/frontend-design-defaults.md").is_file())
        for relative in ADVIS_ONLY_ENTRYPOINTS:
            with self.subTest(skill=relative):
                self.assertTrue((SKILLS_ROOT / relative).is_file())
        for relative in (
            "token-optimizer/SKILL.md",
            "token-coach/SKILL.md",
            "token-dashboard/SKILL.md",
            "UIForge/emil-design-eng/SKILL.md",
        ):
            with self.subTest(skill=relative):
                self.assertTrue((SKILLS_ROOT / relative).is_file())

    def test_reaforge_and_rustforge_safety_and_reference_material_exist(self):
        rea = SKILLS_ROOT / "REAForge"
        rust = SKILLS_ROOT / "RustForge"
        self.assertTrue((rea / "SKILL.md").is_file())
        self.assertTrue((rea / "LICENSE").is_file())
        self.assertTrue((rea / "references/responsible-use.md").is_file())
        rea_text = (rea / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("Work only on software, devices, services, and data the user owns or is authorized to examine", rea_text)
        self.assertTrue((rust / "SKILL.md").is_file())
        self.assertTrue((rust / "LICENSE").is_file())
        self.assertTrue((rust / "references/rust-skills-map.md").is_file())

    def test_visual_companion_is_available_and_requires_approval(self):
        visual = SKILLS_ROOT / "AutoForge" / "visual-companion"
        self.assertTrue((visual / "SKILL.md").is_file())
        self.assertTrue((visual / "scripts/server.cjs").is_file())
        self.assertTrue((visual / "scripts/start-server.sh").is_file())
        self.assertTrue((visual / "scripts/stop-server.sh").is_file())
        self.assertTrue((visual / "scripts/frame-template.html").is_file())
        content = (visual / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("Obtain approval before starting", content)

    def test_agentforge_review_templates_and_autoforge_change_review_are_present(self):
        agent_refs = SKILLS_ROOT / "AgentForge" / "references"
        self.assertTrue((agent_refs / "spec-document-reviewer-prompt.md").is_file())
        self.assertTrue((agent_refs / "plan-document-reviewer-prompt.md").is_file())
        change_review = SKILLS_ROOT / "AutoForge" / "references" / "change-review.md"
        self.assertTrue(change_review.is_file())
        self.assertIn("references/change-review.md", self.autoforge)

    def test_native_capability_skill_design_guidance_is_linked_and_present(self):
        rule = ROOT / ".agent/rules/skill-design-native-capabilities.md"
        guide = ROOT / "docs/skill-design-guidelines.md"
        writer = SKILLS_ROOT / "writing-skills" / "SKILL.md"
        self.assertTrue(rule.is_file())
        self.assertTrue(guide.is_file())
        self.assertTrue((ROOT / ".agent/rules/minimal-robust-engineering.md").is_file())
        self.assertIn("../../../docs/skill-design-guidelines.md", writer.read_text(encoding="utf-8"))
        self.assertTrue((writer.parent / "../../../docs/skill-design-guidelines.md").resolve().is_file())

    def test_sync_record_pins_source_and_documents_local_exceptions(self):
        note = (ROOT / "docs/DEVFORGE-SKILL-SYNC.md").read_text(encoding="utf-8")
        self.assertIn("2b14b7647896426d368ab2e2ff3cd472d3e00c93", note)
        self.assertIn("ADVIS-only skills", note)
        self.assertIn("zero-byte placeholders", note)

    def test_mixed_line_endings_are_removed_from_affected_skills(self):
        for relative in MIXED_ENDING_REPAIRS:
            path = ROOT / relative
            data = path.read_bytes()
            with self.subTest(path=relative):
                self.assertNotIn(b"\n", data.replace(b"\r\n", b""))


if __name__ == "__main__":
    unittest.main()
