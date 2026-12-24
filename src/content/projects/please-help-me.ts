import type { Project } from "../types";

const project: Project = {
  "slug": "please-help-me",
  "title": "Please Help Me",
  "summary": "A local calendar that compares ways to fit work around deadlines, commitments and working preferences, with each plan held for review.",
  "publishedAt": "2026-11-16",
  "period": "2026",
  "role": "Personal application project",
  "status": "In progress",
  "tags": [
    "TypeScript",
    "React",
    "Node.js",
    "SQLite",
    "Scheduling algorithms"
  ],
  "outcome": "Six heuristic scheduling strategies and a reviewable planning loop are implemented locally; a fixed packing case improves on deadline-first placement, while better real-world follow-through remains unmeasured.",
  "sections": [
    {
      "id": "problem",
      "title": "One calendar",
      "blocks": [
        {
          "type": "text",
          "content": "I wanted to outsource my time blocking and end up with one definitive calendar that accounts for all my deadlines, with the plan built around my preferences and habits. Basically, I wanted to hand off the work of turning those deadlines into a schedule I could actually follow."
        },
        {
          "type": "text",
          "content": "So I built a local calendar and task planner around that, starting with fixed commitments, tasks, deadlines and work sessions, then adding capacity calculations, alternative schedules and a record of the choices made around them. The scheduler checks whether the remaining work fits into the hours I've actually made available, with breaks, buffers and daily limits counted, because an empty rectangle on a calendar doesn't necessarily mean another hour of work is realistic, and a plan that covers every deadline still has to be one I can follow."
        },
        {
          "type": "image",
          "src": "/images/projects/scheduler-sample-week.png",
          "caption": "The actual local calendar interface, captured with the built-in sample week in a fresh temporary database on 16 November 2026. All tasks and events shown are demo records, not my personal calendar."
        },
        {
          "type": "text",
          "content": "[missing problem context] Add the preferences and habits that matter most, and a concrete example of what the previous planning process failed to account for."
        }
      ]
    },
    {
      "id": "architecture",
      "title": "Work and its rectangles",
      "blocks": [
        {
          "type": "text",
          "content": "I kept three kinds of record separate: a task is work still to do, an event blocks out time, and a session sets aside part of a task for a particular slot. That way a report can need three hours and have two sessions without turning into two separate deadlines, and moving either session leaves the task’s remaining effort as it was. React and FullCalendar handle the interface, an Express API and SQLite keep the records, and a shared TypeScript engine does the capacity and scheduling calculations. It runs as a single-user app on my machine, so persistence just means the records survive a restart, not that they sync across devices."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/scheduler-workflow.png",
          "caption": "The planning workflow from the project’s technical documentation: task inputs and availability feed a planning snapshot, candidate schedules pass through review and application, and progress feeds replanning and preference evidence. Original Mermaid export supplied by the author. This is a process map; the proposed evaluation harness and improved real-world follow-through are not established by the diagram.",
          "technical": true
        },
        {
          "type": "text",
          "content": "Those records feed a planning snapshot along with the working rules and existing allocations. Capacity calculation works out the time available, candidate generation tries to place the work, and a review step decides which proposal becomes the accepted schedule, with progress updates and changed commitments feeding another pass. Keeping those steps apart matters because having enough hours in total doesn't mean the work fits: four free 30-minute gaps still can't hold a task that needs two uninterrupted hours."
        }
      ]
    },
    {
      "id": "scheduler",
      "title": "It has to fit",
      "blocks": [
        {
          "type": "text",
          "content": "Capacity calculation expands recurring commitments in their own time zones, takes out their overlap with working windows and breaks, and applies daily limits and a contingency buffer. The engine then takes eligible tasks in order and greedily fills valid gaps, respecting deadlines, earliest starts, dependencies and minimum or maximum session lengths. A dependent task only becomes schedulable once its predecessor is complete or has been fully allocated first. Anything with unknown effort or a blocked dependency stays in the unallocated report, so a calendar that looks complete can't quietly hide work the engine had no basis for placing."
        },
        {
          "type": "text",
          "content": "The placement details matter even for a small task. If 60 minutes of work needs sessions of at least 30 minutes, putting 59 minutes into the first available gap leaves one minute that can't form a valid session. The engine can place 30 minutes first and keep another usable 30-minute block, and it will also give up an otherwise stable placement if keeping existing sessions would cause an avoidable shortfall on an earlier deadline."
        },
        {
          "type": "text",
          "content": "Deadline ordering is a sensible start, but it can use up the only long gap on a short task and leave longer work stranded. So the app now builds six candidates from the same snapshot: deadline-first with preservation, fresh deadline placement, long blocks first, large tasks first, priority-first and personal fit. It compares constraint errors first, then cumulative shortfall at each deadline, then total known unallocated work, supported preferences, disruption and session count. Those are ordered tests rather than one weighted score, so a nicer preference score can't make up for worse deadline coverage. Six heuristics give me alternatives to look at, rather than a globally optimal schedule or six separately validated improvements."
        },
        {
          "type": "text",
          "content": "[missing alternatives] Add which scheduling approaches you considered before choosing these heuristics, and why that compromise suited the first version."
        }
      ]
    },
    {
      "id": "acceptance",
      "title": "Before committing",
      "blocks": [
        {
          "type": "text",
          "content": "A preview saves the planning inputs, all six candidates and the reasons for the recommendation without touching the accepted sessions. Choosing a different candidate updates the explanation, with a warning if its constraint or deadline coverage is worse. On acceptance, the app checks the current records and rules against the saved state fingerprint, checks the learning settings, and rejects expired previews or sessions that have already started, since a confirmation only means something if it still applies to the calendar I'm looking at."
        },
        {
          "type": "text",
          "content": "Session changes, acceptance history and the undo record are then written in one SQLite transaction, so a failed write can't leave half a plan applied. Undo restores the previous sessions only while the workspace still matches the state right after acceptance; if I've edited things since, it refuses rather than overwriting newer work. Locked sessions still go through conflict checks too. All of that gives replanning a controlled way to change the calendar, though it doesn't say anything about whether the chosen schedule is any good."
        },
        {
          "type": "text",
          "content": "A separate branch, still unmerged, works on what happens once a session is over. It grew out of an earlier version of the app, so it doesn't include the six candidates or the placement learning described here. On that branch I can mark a session as done, finished early, partly done or skipped, and if there's work left I say how many minutes, so the calendar replans from that figure instead of treating the slot as progress. It only publishes the next three days by default but forecasts 30, which lets work due later claim time early enough. There's also an optional nightly review that applies its changes without waiting for me to accept them, and it stays off unless I turn it on."
        },
        {
          "type": "text",
          "content": "That branch's 75 automated tests pass, and its recorded browser check followed a partly finished session through to a revised calendar on a disposable database, so it shows the replanning works on made-up records and says nothing yet about my own weeks."
        }
      ]
    },
    {
      "id": "assistant",
      "title": "Let the model talk",
      "blocks": [
        {
          "type": "text",
          "content": "The assistant handles the messier side of the input. It can read calendar context, ask for planning calculations and propose an assessment with a task breakdown, dependencies, assumptions and separate human and AI effort ranges, while the deterministic engine still does the capacity calculation and places the sessions. Accepting an assessment saves the expected human effort and dependencies for planning, and marking it as reviewed for training is a separate action, so a model’s proposal can't quietly become either confirmed workload or its own correct answer."
        },
        {
          "type": "text",
          "content": "In the saved implementation checks, a live Codex call produced a structured assessment through the planner’s tools without changing confirmed effort. That shows the proposal path works, but how accurate the estimates are still needs reviewed reference cases. Text-provider, external-source and voice paths exist, although live voice-provider and Canvas acceptance are still waiting on configuration and testing. This web app is also separate from the earlier Python terminal assistant listed on this site, so that one's Google integrations don't count as evidence for this."
        }
      ]
    },
    {
      "id": "next",
      "title": "Learning my habits",
      "blocks": [
        {
          "type": "text",
          "content": "The app records placement choices, like moving a session or accepting a candidate, and groups them by task type, weekday, four-hour time band, session length and recent commitments. Repeatedly editing one session counts as its latest choice rather than as lots of apparently independent votes, and accepting a suggestion counts for less than placing a session directly. By default a group needs five distinct sessions before it's used, older evidence has a 45-day half-life, and groups without enough support stay neutral."
        },
        {
          "type": "text",
          "content": "Those observations can nudge placement within the confirmed constraints, but moving a session doesn't tell me why the original slot didn't work or how much got done. So the evaluation keeps observed choices, optional actual-time reports, completion markers and missing outcomes apart, and historical checks leave out anything observed after their cutoff. It also follows the candidate I actually accepted, rather than crediting the first recommendation when I picked something else. It would be easy to draw a flattering learning curve by treating every elapsed slot as a successful work session, but that would be measuring the calendar rather than the work."
        }
      ]
    },
    {
      "id": "evidence",
      "title": "A plan isn’t progress",
      "blocks": [
        {
          "type": "text",
          "content": "The fixed packing test makes the case for trying another ordering pretty concrete. There's a 90-minute morning window and a 45-minute afternoon window, with a 45-minute task due first and a 90-minute task that needs one uninterrupted session. Deadline-first placement puts the short task in the morning and leaves nowhere valid for the long one. An alternative saves the morning for the long task and moves the short one to the afternoon, taking known unallocated work from 90 minutes to zero. That's a genuine improvement on this particular setup, with known effort and fixed availability, though it says nothing yet about hours saved or whether I'd actually follow through."
        },
        {
          "type": "text",
          "content": "Automated checks cover record persistence, scheduling constraints, stale previews, acceptance and undo, along with distinct-session preference support, chronological cutoffs and evaluation of user overrides. Rerunning the learning tests for this write-up gave 13 of 14 passes, including the packing comparison, but the personal-fit timing test returned the baseline where it expected a personalised candidate. The fixture mixes current recording times with a fixed replay cutoff, which looks like the cause, although that still needs a controlled check. The earlier browser checks went through proposals, selection, acceptance, undo and reports in an isolated synthetic workspace. None of it shows better follow-through in real life yet."
        },
        {
          "type": "text",
          "content": "The separate assessor pipeline exports reviewed examples, groups related briefs into chronological train, validation and test splits, and compares untuned, LoRA-tuned and reference outputs on the same frozen inputs. A synthetic runtime exercise got through training and inference, but the random local base and its adapter returned no valid assessment on the single test case, while the reference did. The quality gate failed, so no trained assessor was promoted, and the 15 November acceptance audit had recorded zero reviewed training examples in the pilot anyway, so this was never going to stand in for an assessment-quality benchmark."
        },
        {
          "type": "text",
          "content": "The next step is a more independent test of scheduling and replanning, with workload estimation held fixed so the two problems can be looked at separately. The plan specifies five fictional month-long profiles and timed disruptions, including delayed cancellation notices, overruns and completion reports that arrive after the work. They're authored fixtures and a sequential protocol rather than finished actor simulations, and the runner, shared simulation clock and independent evaluator are still only proposed. Static comparisons can test coverage and disruption, but only ordinary use will show which plans get accepted, revised and followed through to their deadlines. The planning loop is in place, but the thing I set out to build, a calendar I can reliably delegate to, isn't there yet."
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/please-help-me.webp",
  "coverAlt": "Illustrative deadline streams: nine coloured task ribbons enter wide from the left, split into thinner session strands and narrow as they run toward their deadlines, on sand."
};

export default project;
