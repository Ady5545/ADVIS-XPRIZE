from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[4]
SKILLS_ROOT = ROOT / ".agent" / "skills"
AUTOFORGE_PATH = SKILLS_ROOT / "AutoForge" / "SKILL.md"

MIXED_ENDING_REPAIRS = (
    ".agent/skills/ask-sonner/SKILL.md",
    ".agent/skills/brandkit-gen/SKILL.md",
    ".agent/skills/gravitas/SKILL.md",
    ".agent/skills/imagegen-frontend/SKILL.md",
    ".agent/skills/project-intelligence/SKILL.md",
    ".agent/skills/write-swift/SKILL.md",
    ".agent/skills/writing-skills/SKILL.md",
)


class UniversalRoutingContractTests(unittest.TestCase):
    def setUp(self):
        self.autoforge = AUTOFORGE_PATH.read_text(encoding="utf-8")

    def test_all_skill_entrypoints_handoff_to_autoforge(self):
        entrypoints = sorted(SKILLS_ROOT.rglob("SKILL.md"))
        self.assertGreater(len(entrypoints), 0, "No skill entrypoints were found.")

        for path in entrypoints:
            if path == AUTOFORGE_PATH:
                continue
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

        separate_entrypoint = SKILLS_ROOT / "AutoForge" / "precontext" / "SKILL.md"
        self.assertFalse(separate_entrypoint.exists())
        self.assertNotIn(".agent/skills/AutoForge/precontext/SKILL.md", self.autoforge)

        claude_autoforge = ROOT / "claude" / "skills" / "autoforge" / "SKILL.md"
        claude_precontext = ROOT / "claude" / "skills" / "autoforge" / "precontext" / "SKILL.md"
        self.assertFalse(claude_precontext.exists())
        self.assertIn(required_sections[0], claude_autoforge.read_text(encoding="utf-8"))

    def test_adhd_interaction_defaults_are_always_active_and_integrated_inline(self):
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

        standalone_entrypoints = (
            SKILLS_ROOT / "i-have-adhd" / "SKILL.md",
            SKILLS_ROOT / "AutoForge" / "i-have-adhd" / "SKILL.md",
        )
        for path in standalone_entrypoints:
            with self.subTest(path=path):
                self.assertFalse(path.exists())

        claude_autoforge = ROOT / "claude" / "skills" / "autoforge" / "SKILL.md"
        self.assertEqual(
            claude_autoforge.read_text(encoding="utf-8"),
            self.autoforge,
            "Claude AutoForge mirror must exactly match the canonical skill.",
        )

    def test_specialist_and_non_development_routes_are_explicit(self):
        for route in (
            "UIForge", "AnimForge", "DemoForge", "RankForge", "VoiceForge",
            "QualityForge", "writing-skills", "diagnosing-superpowers",
            "project-intelligence", "doc-audit-sync",
            "write-swift", "imagegen-frontend", "brandkit-gen", "media-use",
            "screenshot-driven-ui", "ask-sonner",
            "AgentForge",
        ):
            with self.subTest(route=route):
                self.assertIn(route, self.autoforge)

    def test_autoforge_does_not_route_to_missing_token_skills(self):
        for missing_skill in ("token-coach", "token-dashboard", "token-optimizer"):
            with self.subTest(skill=missing_skill):
                self.assertNotIn(missing_skill, self.autoforge)

        for removed_route in ("fleet-auditor", "resume-checkpoint"):
            with self.subTest(skill=removed_route):
                self.assertNotIn(removed_route, self.autoforge)

    def test_skill_authoring_and_session_diagnosis_bypass_software_precontext(self):
        self.assertIn("do not run software precontext", self.autoforge)
        self.assertIn("strict read-only boundary", self.autoforge)
        self.assertIn("Do not run this procedure for pure writing", self.autoforge)

    def test_agentforge_is_conditional_on_actual_subagent_dispatch(self):
        self.assertIn("only after deciding that one or more subagents will actually be dispatched", self.autoforge)
        agentforge = (SKILLS_ROOT / "AgentForge" / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("Activate only after AutoForge has selected real subagent dispatch", agentforge)
        self.assertIn("one or more subagents will actually be dispatched", agentforge)

    def test_upstream_source_snapshots_do_not_receive_devforge_routing(self):
        snapshots = list(SKILLS_ROOT.rglob("*UPSTREAM-SKILL.md"))
        snapshots += list(SKILLS_ROOT.rglob("*SOURCE-SKILL.md"))
        for path in snapshots:
            with self.subTest(snapshot=path.relative_to(SKILLS_ROOT)):
                content = path.read_text(encoding="utf-8")
                self.assertNotIn("## DevForge Orchestration (Mandatory)", content)

    def test_mixed_line_endings_are_removed_from_affected_skills(self):
        for relative in MIXED_ENDING_REPAIRS:
            path = ROOT / relative
            data = path.read_bytes()
            with self.subTest(path=relative):
                self.assertNotIn(b"\n", data.replace(b"\r\n", b""))

    def test_manifest_and_readme_document_universal_routing(self):
        manifest = (ROOT / "IMPORT_MANIFEST.md").read_text(encoding="utf-8")
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("Universal AutoForge orchestration", manifest)
        self.assertIn("universal AutoForge intake/dispatch", readme)

    def test_lifecycle_uses_native_capabilities_with_devforge_policy_fallbacks(self):
        for invariant in (
            "### Capability-aware workflow selection",
            "Discover, do not assume",
            "Prefer native capability",
            "Retain DevForge policy",
            "Use fallbacks selectively",
            "Avoid duplicate execution",
            "native planning capability",
            "test-first policy",
            "references/change-review.md",
            "finishing-a-development-branch",
        ):
            with self.subTest(invariant=invariant):
                self.assertIn(invariant, self.autoforge)

    def test_redundant_generic_workflow_entrypoints_are_removed(self):
        removed = (
            "brainstorming/SKILL.md",
            "writing-plans/SKILL.md",
            "verification-before-completion/SKILL.md",
        )
        for suffix in removed:
            for root in (
                SKILLS_ROOT / "AutoForge",
                ROOT / "claude" / "skills" / "autoforge",
            ):
                with self.subTest(root=root, suffix=suffix):
                    self.assertFalse((root / suffix).exists())

        for retained in (
            "test-driven-development/SKILL.md",
            "using-git-worktrees/SKILL.md",
            "finishing-a-development-branch/SKILL.md",
            "visual-companion/SKILL.md",
        ):
            with self.subTest(retained=retained):
                self.assertTrue((SKILLS_ROOT / "AutoForge" / retained).is_file())

    def test_visual_companion_is_preserved_as_an_optional_skill(self):
        canonical = SKILLS_ROOT / "AutoForge" / "visual-companion"
        claude = ROOT / "claude" / "skills" / "autoforge" / "visual-companion"
        self.assertTrue((canonical / "SKILL.md").is_file())
        self.assertTrue((canonical / "scripts" / "server.cjs").is_file())
        self.assertTrue((canonical / "scripts" / "start-server.sh").is_file())
        self.assertTrue((canonical / "scripts" / "stop-server.sh").is_file())
        self.assertTrue((canonical / "scripts" / "frame-template.html").is_file())
        self.assertEqual(
            (canonical / "SKILL.md").read_text(encoding="utf-8"),
            (claude / "SKILL.md").read_text(encoding="utf-8"),
        )
        self.assertIn("Obtain approval before starting", (canonical / "SKILL.md").read_text(encoding="utf-8"))

    def test_review_templates_are_owned_by_agentforge(self):
        refs = SKILLS_ROOT / "AgentForge" / "references"
        self.assertTrue((refs / "spec-document-reviewer-prompt.md").is_file())
        self.assertTrue((refs / "plan-document-reviewer-prompt.md").is_file())
        agentforge = (SKILLS_ROOT / "AgentForge" / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("Lifecycle review prompt references", agentforge)
        self.assertIn("Do not dispatch a reviewer solely because a template exists", agentforge)

    def test_change_review_reference_is_owned_by_autoforge(self):
        change_review = SKILLS_ROOT / "AutoForge" / "references" / "change-review.md"
        self.assertTrue(change_review.is_file())
        self.assertFalse((SKILLS_ROOT / "AutoForge" / "verification-before-completion").exists())
        self.assertIn("references/change-review.md", self.autoforge)

    def test_retained_lifecycle_policy_mirrors_match(self):
        pairs = (
            ("test-driven-development/SKILL.md", "test-driven-development/SKILL.md"),
            ("using-git-worktrees/SKILL.md", "using-git-worktrees/SKILL.md"),
            ("finishing-a-development-branch/SKILL.md", "finishing-a-development-branch/SKILL.md"),
        )
        claude_root = ROOT / "claude" / "skills" / "autoforge"
        for canonical_rel, mirror_rel in pairs:
            with self.subTest(skill=canonical_rel):
                self.assertEqual(
                    (SKILLS_ROOT / "AutoForge" / canonical_rel).read_text(encoding="utf-8"),
                    (claude_root / mirror_rel).read_text(encoding="utf-8"),
                )


class AgentForgeContractTests(unittest.TestCase):
    AGENTFORGE = SKILLS_ROOT / "AgentForge"
    CLAUDE_AGENTFORGE = ROOT / "claude" / "skills" / "agentforge"

    def setUp(self):
        self.router = (self.AGENTFORGE / "SKILL.md").read_text(encoding="utf-8")
        self.parallel = (self.AGENTFORGE / "dispatching-parallel-agents" / "SKILL.md").read_text(encoding="utf-8")
        self.delegation = (self.AGENTFORGE / "references" / "delegation-and-task-decomposition.md").read_text(encoding="utf-8")
        self.handoffs = (self.AGENTFORGE / "references" / "handoff-contracts.md").read_text(encoding="utf-8")
        self.spec_prompt = (self.AGENTFORGE / "references" / "spec-document-reviewer-prompt.md").read_text(encoding="utf-8")
        self.plan_prompt = (self.AGENTFORGE / "references" / "plan-document-reviewer-prompt.md").read_text(encoding="utf-8")

    def test_autoforge_owns_dispatch_decision(self):
        self.assertIn("AutoForge** owns the decision whether subagents should be dispatched", self.router)
        self.assertIn("does not independently reopen the dispatch decision", self.router)
        self.assertIn("return the finding and recommendation to AutoForge", self.router)
        self.assertIn("Validate the approved delegation", self.delegation)
        self.assertNotIn("Decide whether to delegate", self.delegation)
        self.assertNotIn("Assess delegation value", self.router)

    def test_parallel_dispatch_requires_verified_host_concurrency(self):
        self.assertIn("active host explicitly supports concurrent dispatch", self.parallel)
        self.assertIn("Confirm that the host explicitly documents or exposes concurrent dispatch semantics", self.parallel)
        self.assertIn("Do not infer concurrency", self.parallel)
        self.assertIn("sequential topology", self.parallel)
        self.assertNotIn("Subagent (general-purpose)", self.parallel)
        self.assertNotIn("Multiple dispatch calls in one response = parallel execution", self.parallel)

    def test_parallel_dispatch_does_not_claim_serial_work_is_parallel(self):
        self.assertIn("Never label serial work as parallel", self.parallel)
        self.assertIn("return the limitation to AutoForge", self.parallel)

    def test_verification_scales_to_scope_instead_of_always_running_full_suite(self):
        self.assertIn("Run focused checks for each changed area", self.parallel)
        self.assertIn("Run the full suite only when", self.parallel)
        self.assertNotIn("- Run full test suite", self.parallel)

    def test_handoff_contract_allows_concise_task_specific_fields(self):
        self.assertIn("Essential fields", self.handoffs)
        self.assertIn("Include when relevant", self.handoffs)
        self.assertIn("Omit irrelevant optional fields", self.handoffs)

    def test_reviewer_templates_use_actual_artifacts_not_fixed_directories(self):
        self.assertIn("[ACTUAL SPEC ARTIFACT OR PROVIDED CONTENT]", self.spec_prompt)
        self.assertNotIn("docs/superpowers/specs/", self.spec_prompt)
        self.assertIn("[ACTUAL PLAN ARTIFACT OR PROVIDED CONTENT]", self.plan_prompt)
        self.assertIn("Spec reference (optional)", self.plan_prompt)
        self.assertIn("When no formal spec exists", self.plan_prompt)
        self.assertNotIn("[SPEC_FILE_PATH]", self.plan_prompt)

    def test_manifest_and_sources_reflect_current_ownership_and_adaptation(self):
        manifest = (ROOT / "IMPORT_MANIFEST.md").read_text(encoding="utf-8")
        sources = (ROOT / "SOURCES.md").read_text(encoding="utf-8")
        self.assertIn("does not decide whether to dispatch", manifest)
        self.assertNotIn("owns delegation eligibility", manifest)
        self.assertIn("host-verified concurrent dispatch", manifest)
        self.assertIn("adapted for host-verified concurrent dispatch", sources)
        self.assertNotIn("moved without content changes", sources)

    def test_changed_agentforge_files_match_claude_mirrors(self):
        mirrored = (
            "SKILL.md",
            "dispatching-parallel-agents/SKILL.md",
            "references/delegation-and-task-decomposition.md",
            "references/handoff-contracts.md",
            "references/spec-document-reviewer-prompt.md",
            "references/plan-document-reviewer-prompt.md",
        )
        for relative in mirrored:
            with self.subTest(path=relative):
                self.assertEqual(
                    (self.AGENTFORGE / relative).read_text(encoding="utf-8"),
                    (self.CLAUDE_AGENTFORGE / relative).read_text(encoding="utf-8"),
                )


if __name__ == "__main__":
    unittest.main()
