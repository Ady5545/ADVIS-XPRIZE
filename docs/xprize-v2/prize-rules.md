# The No-Lab Science Prize

Proposed XPRIZE Connect competition, 15 December 2026. All limits, awards and trial procedures are design choices.

## Problem

In 2024-25, 62,509 of 120,819 Indian government schools with secondary sections reported an integrated science lab (51.7%). That leaves 58,310 not reporting an integrated science lab. This count cannot establish how many schools have no lab of any kind. Separately, the national Grade 9 science average in PARAKH 2024 was 40%. Neither figure establishes causation. See [sources](README.md).

A school may find it hard to pay for independent testing before buying an inexpensive teaching method. The prize funds pilots and rewards verified improvement. It leaves room for teachers, physical models and software.

## The winning team will

Help Grade 9 students apply **physical systems** concepts (**forces, motion and pressure**) to unfamiliar problems. Trial organisers verify before enrolment that participating Indian government schools have **no usable science lab for Grade 9**, including subject-specific labs. The trial does not withhold existing facilities.

Constraints (design choices):
| Rule | Value | Reason |
|---|---|---|
| Who | Grade 9 science classes in government schools with no usable science lab for Grade 9 | Verify access directly before enrolment |
| Topic | Grade 9 physical systems: forces, motion and pressure | Focused scope allows fair, equivalent assessment |
| Approach | Any: kits, 3D apps, shared screens, low-cost models, teacher methods | Technology-neutral; ADVIS is never required |
| Fit | Runs inside normal science periods; **no extra teacher hours** | Teachers' time is the real limit |
| Connectivity | Lessons **work offline** without reliable internet | Instruction must continue during outages |
| Safety | Safe for non-lab classrooms (no hazardous materials, special ventilation or facility upgrades); student privacy and guardian consent protected | Protects students in ordinary classrooms |
| Language | Available in the trial schools' language(s) of instruction with verified **language equivalence** (adaptable later) | Comparable learning and scoring across languages |
| Cost | Independently audited **under $10 per student per year** at district trial scale, **including donated or subsidised items** valued at real prices (devices amortised over 3 years, plus kits, licences, training, support and maintenance, divided by students taught) | Keeps winners affordable for districts; stops price gaming |

## Measurement
- **Calibration before entry:** Before applications open, independent evaluators pilot the test across trial languages in non-competing no-lab Grade 9 schools to check difficulty, typical gain, teacher-and-classroom variation and language equivalence. Use those data to verify whether the proposed 15-point observed threshold is challenging yet attainable, then publish and freeze before entry the final threshold, preregistered common rubric, minimum sample sizes, common district aggregation weights, cost formula, multiplicity adjustment and ranking rule (keeping actual test questions confidential).
- **Conceptual assessment:** Independent assessors administer and score equivalent, unseen tests out of 100 before and after one school year on **forces, motion and pressure**—asking students to explain why, predict what happens next, and read diagrams of unfamiliar systems rather than recall definitions—using the preregistered common rubric.
- **Dual win criteria and ranking:** Compare each finalist's average pre-to-post gain against the shared usual-teaching arm's average gain within each shared district, and combine those district-level differences using common district aggregation weights set before entry (for example, +20 vs +5 gives a 15-point advantage). Qualifying requires two separate checks: (1) an unrounded observed advantage at least equal to the frozen threshold (proposed 15 points), and (2) a multiplicity-adjusted 95% confidence interval strictly above zero accounting for teacher-and-classroom clustering (keeping all classes taught by one teacher together in variance calculations), district stratification, common district aggregation weights, baseline scores, multiplicity across finalist arms and missing data. Qualifying finalists are ranked by their observed advantage rounded to the nearest 0.1 point (half up), and tied top qualifying finalists split the $9M grand prize equally. The national 40% PARAKH average is not a trial baseline or evidence of feasibility.
- **Sample planning & missing data:** Set district, teacher and classroom sample sizes before launch using calibrated variation, clustering (keeping all classes taught by one teacher together in randomisation and variance calculations) and expected attrition to ensure power after multiplicity correction. Analyse students in their assigned arms, track everyone enrolled at baseline, offer make-up tests, report missingness and apply the preregistered missing-data procedure.

## Rounds
1. **Round 1 (year 1):** Any team enters with a written plan. Judges select up to 10 teams—each receiving $100,000 to pilot in a few no-lab schools—against published criteria set before entry: fit with Grade 9 forces, motion and pressure conceptual learning, feasibility inside normal science periods with no extra teacher hours, offline operation, classroom safety, readiness in trial languages, projected cost under $10 per student per year at district trial scale (including donated items) and operational readiness to run a pilot. Teams that pass a feasibility check, a safety review, an independent cost audit (<$10/student/year including donated costs) and submit an ongoing district adoption plan with documented post-trial prices advance.
2. **Round 2 (year 2):** Up to ten finalists (the teams that passed the pilot checks) run for one school year in the same districts in verified no-lab Grade 9 classrooms. Within each shared district, independent evaluators randomly assign teachers across all finalist arms and a usual-teaching arm, keeping all classes taught by one teacher together in one arm in both randomisation and variance calculations. Evaluators monitor for cross-arm sharing and enforce safety, guardian consent and baseline protocols.
3. **Judging & mystery-machine showcase (year 3):** Independent analysts complete scoring and lock the judging outcome under the preregistered plan before the showcase and before any results are released. Qualifying requires an unrounded observed advantage at least equal to the frozen threshold (proposed 15 points) and a positive multiplicity-adjusted 95% confidence interval, with qualifying finalists ranked by observed advantage rounded to the nearest 0.1 point (half up). Tied top qualifying finalists split the $9M grand prize equally, and if no finalist meets both win criteria, no grand prize is awarded. After judging is locked, and before results and any prize are announced, consenting student volunteers (with guardian consent) from participating classes demonstrate how an unseen mystery machine works using forces, motion and pressure. This showcase does not affect scoring or judging and discloses no individual scores. The locked results are then announced.

## Purse and timeline
- Before opening entries, organisers must secure a separate sponsor budget to pay for every finalist's Year 2 lesson delivery and independent evaluation. If funding falls short, organisers postpone the launch. No sponsor has committed under this proposal.
- Organisers pay documented delivery costs under the same published terms for every finalist. The audit counts equipment, materials, licences, training, maintenance and support even when donated or sponsor-funded. It excludes independent research costs. Trial funding comes from outside the prize purse.
- Up to **$10 million**: up to $1M for Round 1 ($100,000 × up to 10 teams) + **$9M grand prize** (split equally in a tie).
- **3 years:** calibrate and pilot, shared-district randomised trial, score and lock judging, hold showcase, then announce results.

## Impact

If the proposed target holds, a qualifying method would improve average scores by at least 15 points more than usual teaching on the same 100-point scale. An average gain of 20 points against 5 for usual teaching would meet that threshold. Analysts must also confirm a positive effect at 95% confidence.

At the audited district rate, the annual cost works out to less than $10,000 per 1,000 students. This illustrates the cap. Actual costs for an individual school could differ. Districts could compare results and ongoing costs before choosing a method.

## Personal connection

Use [slide 10 of the course script](pitch-script-course.md#7-back-to-the-pump) for the exact closing lines. ADVIS explains why Affan and Aadyant care about independent understanding. The pitch includes no app demonstration. Entrants can choose their own approach.

Repo basis: exploded view, not mechanical disassembly (src/learning/LessonCatalog.ts:55-61); anatomy (src/scientific/HumanAnatomyModel.ts). All 10 lessons are tagged HIGH_SCHOOL; the schema supports UNDERGRADUATE (src/learning/LessonSchema.ts:1) but no content is tagged above high school yet, so university use is stated as intent, not fact. "No class has tested it" removed: no evidence either way for the high-school app.
