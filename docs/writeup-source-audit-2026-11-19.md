# Write-up evidence and limits

Consolidated against portfolio records on 9 December 2026. External source paths below record earlier inspections; they were not re-opened during consolidation. Results and tests retain their original dates and scope. Code establishes behaviour, not personal motive, authorship or measured usefulness.

Preserve author-supplied facts, stable section IDs, original figures and their qualifications. Figure provenance lives in `public/images/projects/technical/sources.json`; earlier portfolio records and verification remain under `output/`. These accounts are editorial drafts, not blanket author approval.

## State of the Strait

**Sources:** `state-of-the-strait/scripts/{ships_s2,sg_detect,sg_model,sg_repair_models}.py`; `bunker/{validation.csv,high-error-months.md,quantitative-count-explanation.md}`; `bunker/model-repair/{specification.md,REPORT.md,scores.csv,predictions.csv,manifest.json}` and `october-check/`.

- Preserve the oil-inventory introduction and the distinction between Hormuz exploration, Singapore detection and bunker-sales forecasting. Optical cloud filtering and inspection crops are not an automated ship/cloud classifier. Radar boxes are candidate detections, not independently verified labels; matching aggregate counts cannot establish detection accuracy.
- PortWatch is AIS-derived, with access and missing-transmission limitations. Anchorage boundaries include reconstructed chartlet outlines and an approximate eastern box; figures differ in date and extent.
- Forecasts use earlier-month fitting on the same 82 eligible months, January 2019–September 2026, with gaps and revised official sales. The assumed release date is the following month's tenth. Original history, satellite additions and satellite-only forecasts are separate tests.
- Original total counts did not improve history: approximately 4.70% versus 4.68% MAPE. Satellite-only MAPE was 6.69%, versus 5.31% for carrying forward the previous month's sales; historical sales still supplied its training labels.
- The fixed repair study reduced history MAPE from 4.677% to 3.896%. Selected petroleum counts reached 3.736% against their **matched 3.931% control**; total counts still did not help. All 22 candidate/control rows remain relevant, not only the selected result. These months and subgroups had already been inspected.
- Six forecasts were frozen before retrieving October 2026's target. That additional month did not confirm the petroleum increment. One month cannot validate selection; the proposed twelve-month prospective comparison remains future work. No general satellite advantage or promoted satellite model is established.
- The December 2025 miss remains unexplained. Precautionary fuel buying is a hypothesis, not a measured cause.

**Dated checks:** the 19 November record at `output/writeup-revision-2026-11-19/validation.json` reports 16 research unit tests, six frozen-forecast reconstructions, 22 × 82 predictions and unchanged original prediction hashes. Content/type checks and twelve responsive views across Strait, crop, scheduler and CareerSphere passed; source-identical added figures and original anchors/media were checked. These are historical checks, not current reruns.

## Satellite crop forecasting

**Sources:** `crop-yield-research/README.md`; `maize/{WORKFLOW_ASSESSMENT,WEATHER_SPATIAL_COMPARISON,RESEARCH_MAP}.md`; `maize/radar/README.md`; `multicrop/{README,PHASE_1_RESEARCH_SUMMARY,AGGREGATE_SATELLITE_WEATHER,BRETAGNE_2022_RESEARCH}.md`; `multicrop/phase1_package_v1/{research_status.json,data/final_scores.csv,figures/}`.

- The author's supplied aim—understanding heatwave/disaster effects and obtaining early regional production forecasts—resolves the old missing-motive prompt. July priority, same-year comparisons, separation of independent and official-informed forecasts, and stopping phase-one tuning are author-grounded. Exact pilot-region selection and any downstream trading/policy decision remain unspecified. PlanetScope was considered; no account or usable archive was verified.
- Maize means grain-and-seed **yield in t/ha**. The same-year Centre grain pilot is separate from the regional forecast benchmark; greenness is not a validated crop-health scale. Radar scattering differs from optical greenness; fusion occurs through features. Earlier-year fitting and a seven-day weather cutoff do not establish historical satellite availability or causal effects.
- Fresher optical readings improved sampled-site coverage/age, not measured regional crop-area coverage; July MAE worsened from 0.828 to 0.839 t/ha. Expanded weather sampling improved 0.816→0.808 on 20 region-years, 2022–2025; excluding provisional 2025 gave 0.895→0.883. Satellite inputs did not improve that weather result. Keep mixed checkpoints, September failure and the rejected scaling repair visible.
- The later target is economically weighted all-crop production change, **not tonnes or maize yield**. Cropland/rangeland FPAR is not field-level crop identification; economic shares do not label fields. Calendar and year-on-year features changed together.
- July results on the exact-three cohort comprise 27 region-years, 2017–2025, per label delay: baseline/calendar MAE 6.466/5.912 percentage points with two-year delay and 6.674/5.978 with three-year delay; two-year recent-stress MAE 5.649. Keep the seven-region extension separate. These use revised archives, semi-final 2024 and provisional 2025, repeatedly inspected seasons and no fresh holdout.
- A ninety-day satellite holdback removed the year-on-year July benefit; it is sensitivity analysis, not measured latency. The copy-gated replay has only six cases per delay, a different crop-only recipe and revised weather/harvest data; it does not resolve long-history availability.
- Bretagne 2022 production fell 10.7%; forage −6.77 pp and horticulture/vegetables −2.88 pp are accounting contributions, not causal estimates. July baseline/calendar/recent-stress forecasts were +1.49%, +5.77%, +7.89%. Later publications diagnose the miss; they were unavailable to those forecasts.
- Phase one was packaged on 18 November 2026; development is paused, the baseline retained and no candidate promoted. No causal heat/export result or independent validation is established. Restart needs historical source vintages, compatible targets, representative crop/field support, cumulative forage observations and genuinely new confirmation evidence. Terse role metadata does not establish ownership of every implementation detail.

**Dated checks:** on 19 November, five July score/delay pairs were checked against saved scores and all seven figures existed. No acquisition, fitting or source validation script ran. An intermediate content check failed on the scheduler's period format; later integrated content/type checks passed. Neither result validates the science.

## Please Help Me

**Sources:** `please-help-me/{README.md,package.json}`; `shared/{planning,scheduler}.ts`; `server/{adaptive,plans,learning}.ts`; `docs/{workflow,implementation-map,simulation-personas,simulation-protocol}.md`; `tests/learning.test.ts`; author account and résumé note `projects/claude-pa.md`.

- The author built the web app/engine to delegate time blocking into one preference-aware calendar. Do not invent daily-use history. The earlier Python terminal assistant is a distinct implementation, now retired as a portfolio entry.
- Tasks, events and sessions have separate meanings in the local React/FullCalendar, Express and SQLite system. Capacity construction unions/subtracts commitments and breaks, then applies caps/buffers; dependencies, earliest starts, session bounds, fragment handling and preservation fallback affect placement. Available capacity alone does not imply schedulability.
- Six heuristic configurations share one snapshot. Ranking prioritises constraint errors, cumulative deadline shortfalls and total known unallocated effort before preferences, disruption and session count. No global optimality or cross-user benefit is established.
- Apply checks frozen state, learning revision, expiry and starts; session/history/undo writes are transactional. Undo refuses intervening changes.
- Preference evidence uses distinct sessions, temporal cutoffs, support and recency; acceptance is weaker than direct edits. Completion markers are not proof of work. Planning acceptance and training review are separate; duration estimates are not established accurate.
- The packing fixture has 90-minute morning and 45-minute afternoon windows, a short earlier-due task and a long task requiring 90 uninterrupted minutes. Known unallocated effort falls 90→0 **on that fixture only**.
- One synthetic assessor case was schema-valid for the reference but invalid for both random base and tuned adapter: the quality gate failed. Zero reviewed pilot examples describes the **15 November audit**, not a current database query.
- Five fictional month-long profiles and temporal cases are specified; initial previews are not sequential actor execution. Runner, clock integration and independent evaluation remain proposed. Real follow-through, reviewed training data, useful tuned-model quality and voice-provider/Canvas acceptance remain unestablished.
- Author input remains: concrete planning failures, important habits/preferences, alternatives considered and why heuristics suited the first version. The saved interface screenshot uses an isolated sample week, not a personal calendar or benchmark.

**19 November test:** `node_modules/.bin/tsx --test tests/learning.test.ts` returned **13 passed, 1 failed**. `supported implicit choices change session timing and length while preserving effort and constraints` expected `personal-fit`, received `baseline` at line 173. Normal current-time `Store.save` timestamps appear later than the fixture's `2026-11-16T08:00:00Z` cutoff; cutoff exclusion suggests a date-dependent fixture problem, but no controlled-clock rerun confirmed it. Do not assert a production defect or fix. Packing, cutoff/distinct-session learning, assessment confirmation, accepted-override evaluation, controlled alternatives, training export and normal HTTP apply/undo checks passed in that run.

## CareerSphere

**Sources:** `careersphere/{README,DECISIONS}.md`; `docs/{algorithm_card,data_card,failure_cases,DEPLOY}.md`; `scripts/{03_ingest_jobs_snapshot,04_build_mcf_skill_crosswalk,08_update_live_jobs_motherduck}.py`; `skillgraphsg/ingest/mcf/duckdb_live.py`; `Dockerfile`; author/résumé contribution account.

- Team of two; ingestion/profile enrichment is the author's work. Scoring, sphere and serving remain teammate/team work. First place in Jobs & Skills is author-supplied, not independently verified here.
- Adding jobs ranked by fit was a documented team scope change. Snapshot ingestion keeps latest open/reopened postings, identifiers, URLs, dates, salary fields and separate skill links. Hosted updates replace repeated-job skills; uncertain crosswalks remain unmapped and unmatched academic skills stay market-only.
- Canonical MotherDuck writes and baked, in-process DuckDB serving are different paths. The 24 June decision records lookup timings behind that tradeoff; daily upstream updates do not refresh an existing deployment.
- Older local-only/vanilla-only descriptions, future-hosting language and five fallback jobs are superseded implementation snapshots. Roughly 88,000 postings describes the saved hackathon snapshot, not present vacancies.
- False semantic friends/off-field matches motivated documented changes. The chemical-engineering example and three-résumé check are targeted development evidence, not recommendation accuracy. Demo feedback, posting volume and the award do not measure career outcomes.
- The Cloud SQL→MotherDuck **ingestion** rationale still needs the author; do not substitute the separately documented serving rationale. Source upkeep, serving refresh and recommendation evaluation remain follow-ups; current hosting/maintenance is unverified.

**19 November checks:** test definitions in `tests/{test_mcf_duckdb_live,test_tool_orchestrator}.py` were inspected, not rerun. No application experiments or live-service checks ran. The retained architecture figure is a team diagram.

## GDELT sentiment

**Sources:** `c-finance/README.md`; saved `sp500_preliminary_research.ipynb` §§1–10; `gkg_aggregate.csv`; `cfinance/{data,backtest}.py`; `research/{sentiment_dips,dip_buy,tone_test,tone_vix}/RESULTS.md`; `research/wfo_v{1,2,3}/RESULTS.md`; `wfo_v3/{wfo3,clean,fix_v1,explore_fixed,tone_vital}.py` and saved returns/sensitivity/tone CSVs; résumé project note.

- The recorded sum is 118,420,378 economic-theme GKG records across 3,796 calendar dates, 19 February 2015–29 July 2025: neither unique articles nor BigQuery rows scanned.
- Early same-bar, cost-free rules do not establish tradability. Calendar days map strictly to the next trading session with article-count weighting; a Monday-close signal executes Tuesday close and first earns Tuesday–Wednesday return. Forward returns are labels only; filtering/regime fitting and observable analog outcomes avoid future revision, without claiming causal identification.
- Confirmatory design: 2015–2020; evaluation: 1 January 2021–29 July 2025. All four tone-coefficient p-values exceeded 0.22; rescored legacy rules trailed buy-and-hold. Final OOS CAGR was 1.09%, −0.74%, −2.54% at 0/5/10 bps, versus 12.64% buy-and-hold at 5 bps. Extra-session delay gave 1.29%; random-timing percentile 27.9; average target exposure approximately 7%. Conclusion: no robust timing edge under that design.
- Later tests include dividends and T-bill cash. Their 14.0% total-return benchmark is not the earlier 12.64% price-index test; all-days and sliced-ledger engines also differ, including the documented dropped-first-day discrepancy.
- Sources call an unread `allow` flag a bug; the author's 9 November account says falling-regime buying was intentional. Preserve code/label mismatch without inventing accidental intent. The mean-reversion exit is independently unreachable.
- A fixed variant selected from 20 settings on 2015–2020 Sharpe used next-close execution, 5 bps and reused 2021–2025 evaluation: Sharpe 0.75 versus 0.67, CAGR 13.6% versus 14.0%, drawdown −13.4% versus −24.5%; Sharpe-gap interval −0.46 to +0.56. This is exploratory, not independent confirmation.
- Wider-grid walk-forward Sharpes were 0.11/0.06. Equal retuning gave real tone 0.32, price-only 0.66, shifted-tone median 0.66, buy-and-hold 0.67. Fixed-setting placebos alone overstate tone evidence.
- The volatility relationship weakened with VIX control and did not improve the economic decision. Separate price-only dip-buying work is not GDELT alpha. Lost nuance through aggregation is the author's hypothesis, not a measured failure cause.
- Preserve the causal-flow diagram. `chart_fixed.png` needs the reused-holdout caveat despite its “not used to choose the fix” label; `chart_sensitivity.png` shows the narrow peak. The current TONE cover depicts input data, not either strategy result.
- Original personal trigger, continuation decision and sole responsibility for the causal re-evaluation remain unconfirmed.

**19 November checks:** portfolio content validation passed; no financial experiments reran or source research changed.
