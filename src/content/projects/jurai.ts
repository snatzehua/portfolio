import type { Project } from "../types";

const project: Project = {
  "slug": "jurai",
  "title": "JurAI — Regulatory Research Assistant",
  "summary": "A team prototype that uses retrieved evidence and several agents to review a product feature’s regulatory implications.",
  "publishedAt": "2026-11-15",
  "period": "2025",
  "role": "Team hackathon project · Frontend and LightRAG ingestion",
  "status": "In progress",
  "tags": [
    "Next.js",
    "TypeScript",
    "Google ADK",
    "LightRAG"
  ],
  "outcome": "The prototype produces a structured, cited assessment through a jury–critic loop. I worked on the frontend and LightRAG ingestion.",
  "sections": [
    {
      "id": "problem",
      "title": "Fine here, flagged there",
      "navTitle": "Purpose",
      "blocks": [
        {
          "type": "text",
          "content": "JurAI was our entry for TikTok TechJam 2025, built over the last week of August 2025. The problem we went after is that a product feature can be perfectly fine in one place and raise red flags somewhere else, with California SB-976, the EU Digital Services Act and a growing list of state laws to check against, and the usual answer is a lawyer reading through every feature, which is slow, varies from one reviewer to the next and can miss laws that changed last month."
        },
        {
          "type": "text",
          "content": "So the idea was to take a feature description and a target region and come back with a first-pass report in JSON, saying whether the feature needs region-specific compliance logic, which laws and clauses apply and why, with a citation behind each point, so a reviewer starts from something organised instead of a blank page. [Team README](https://github.com/lcwlouis/techjam-2025/blob/3b51e7c/README.md)"
        },
        {
          "type": "text",
          "content": "[missing problem context] Say whether the geo-compliance brief and the internal codenames came from the TechJam problem statement, and what drew the team (or me) to this problem over the others on offer."
        }
      ]
    },
    {
      "id": "inputs",
      "title": "Jellybean, Spanner and other codenames",
      "navTitle": "What goes in",
      "blocks": [
        {
          "type": "text",
          "content": "A submission is a feature title, a description and one region. The descriptions read like internal product docs, so the one sitting in our submission box as a placeholder is “Curfew login blocker with ASL and GH for Utah minors”, and a model has no way of knowing that ASL means age-sensitive logic or that Jellybean is the parental control system rather than a snack. We kept a table of twenty of these codenames (Spanner, for instance, is a rule engine and “not to be confused with Google Spanner”), and the backend expands each one in place before any agent sees the text. [Terminology table](https://github.com/lcwlouis/techjam-2025/blob/3b51e7c/backend/helper_functions/populate.py)"
        },
        {
          "type": "text",
          "content": "The region list was short: the EU, California, Florida, Utah, the US as a whole, and a “No Specific Region” option that, because the region code wants a two-letter country, is stored as country NO and state TA (apologies to Norway). Behind those sat five legislation files, chunked into a Chroma vector store per region: Wikipedia text on the Digital Services Act, California SB-976, Florida's 2024 HB 3 on online protections for minors, the Wikipedia page for Utah's Social Media Regulation Act, and the US law on reporting child sexual abuse material to NCMEC. That's a thin slice of the law for any of those regions, and a couple of the sources are encyclopaedia pages rather than the statutes themselves, which is fine for a hackathon demo but worth keeping in mind for everything below. [Legislation inputs](https://github.com/lcwlouis/techjam-2025/tree/3b51e7c/backend/rags/naive_rag/input_files)"
        }
      ]
    },
    {
      "id": "pipeline",
      "title": "Five juries and a judge",
      "navTitle": "Agent pipeline",
      "blocks": [
        {
          "type": "text",
          "content": "The pipeline is a team design built on Google's Agent Development Kit. Once the codenames are expanded, the backend looks up similar past verdicts for the chosen region in LightRAG and adds them to the prompt, then five jury agents work on the feature in parallel. Each jury can search the legislation store for its region and falls back to a SearXNG web search when the region isn't covered, and each writes a JSON report with the applicable regulations, quoted snippets, source IDs, related past cases and a confidence number."
        },
        {
          "type": "text",
          "content": "Every jury is paired with a critic that checks the report against a rubric and sends it back for revision, looping until the critic is satisfied or the run hits the iteration limit the user set (one to five in the interface). The juries ran on different models, DeepSeek, Qwen, Gemini 2.5 Flash, Kimi K2 and GPT-5-mini, and each critic used a different model from its jury, on the reasoning that one model's blind spots shouldn't decide the outcome. A final agent, the judge, merges the five reports, removes duplicate citations and is told to note where the juries disagreed. [Agent pipeline](https://github.com/lcwlouis/techjam-2025/blob/3b51e7c/backend/agents/agent.py)"
        },
        {
          "type": "image",
          "src": "/images/projects/jurai.webp",
          "caption": "Our team workflow diagram from the hackathon, showing terminology enrichment, the past-case lookup, parallel juries with their legal-document tool, critic revisions and the final summariser. The committed code ended up with five juries rather than four and calls LightRAG directly instead of through a separate agent. The model names are historical examples from the prototype, not a current provider configuration.",
          "technical": true
        },
        {
          "type": "text",
          "content": "Our README describes the two retrieval routes the other way round, with legislation going through entity-based search and past verdicts through vector similarity. The diagram and the code agree with each other though, so past verdicts live in LightRAG and the legislation in the vector store, and that's how I describe it here."
        }
      ]
    },
    {
      "id": "my-contribution",
      "title": "The bit with buttons",
      "navTitle": "My contribution",
      "blocks": [
        {
          "type": "text",
          "content": "My part was mostly the Next.js frontend. A teammate had set up an empty Next.js project on the first day, and I built a rough skeleton on top of it, then filled in the submission area (with checks for empty fields and limits on iterations and the number of retrieved chunks), the region selector with teammates, the settings panel, the shared card components and the final report view. By the last commit I'd written most of the main page and nearly all of those components. [Frontend history](https://github.com/lcwlouis/techjam-2025/commits/3b51e7c/techjam-frontend)"
        },
        {
          "type": "text",
          "content": "The page streams the juries' and critics' messages into a log as server-sent events and shows the judge's report once the stream finishes, with a confidence badge, the affected regions and their regulations, past case references, each juror's own report and the raw payload. The settings panel holds the terminology editor, which loads the codename table from the backend and saves edits as plain “KEY = Value” lines, so someone can teach it a new codename without touching the code. [Terminology editor](https://github.com/lcwlouis/techjam-2025/commit/79bb98d)"
        },
        {
          "type": "text",
          "content": "On the backend I added the CORS setup so the two halves could talk, the endpoints for the terminology table and for loading each legislation file into its region, and the LightRAG ingestion below. The agent pipeline itself, the retrieval wrappers, the prompts and the model mix were teammates' work, apart from the loop fixes in the next section."
        }
      ]
    },
    {
      "id": "retrieval",
      "title": "Yesterday's verdicts",
      "navTitle": "LightRAG ingestion",
      "blocks": [
        {
          "type": "text",
          "content": "The past-verdict lookup needs past verdicts to find, so I added an ingestion endpoint and had the frontend send every finished report to it automatically. The report goes into the LightRAG workspace for the region the run was made for, where LightRAG pulls out entities and relationships into a small knowledge graph alongside the text, and the next run for that region retrieves from it. A teammate wrote the LightRAG wrapper underneath; the endpoint and the hand-off from the frontend were mine. [Ingestion commit](https://github.com/lcwlouis/techjam-2025/commit/aa5bc1a)"
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain whether choosing LightRAG for past verdicts was my call or the team's, and why a knowledge graph seemed a better fit than plain vector search for verdicts that refer to the same laws and features."
        },
        {
          "type": "text",
          "content": "By the final commit the six workspaces held seventeen stored reports, and looking at them now they show what happens when every run counts as precedent. Repeat runs are stored as separate cases, so the NSP auto-flagging feature appears three times in the US-wide workspace. The workspace follows whichever region was selected rather than anything in the feature, so a “Canada-first” personalised-feed test turns up under California, Utah, the US and No Specific Region. And because the ingest step runs the codename expansion again on a report that had already been expanded once, a few entries read “PF (Personalized feed) (Personalized feed)”. More to the point, nothing stops a wrong verdict from being retrieved as a similar past case for the next feature. [Stored workspaces](https://github.com/lcwlouis/techjam-2025/tree/3b51e7c/backend/rags/light_rag/workspaces)"
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Say whether skipping a human approval step before a report became a past case was a deliberate shortcut for the demo or something we didn't get to."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "Getting the critic to stop",
      "navTitle": "Loop fixes",
      "blocks": [
        {
          "type": "text",
          "content": "The jury and critic loops gave us the most trouble near the end. Early on the jurors had the tool that ends the loop, so a jury could declare itself done without the critic ever weighing in. I took it away from them so only the critic could end the loop, and told the critic to call it when its critique was exactly “No major issues found.”, which I loosened to “contains” about an hour and a half later. I also had a go at duplicate messages in the frontend stream, raised the fixed loop limit from one pass to three around the same time a teammate made it a user setting, and tidied up critic names that didn't match their juries. [Loop fixes](https://github.com/lcwlouis/techjam-2025/commit/8d6bc19)"
        },
        {
          "type": "text",
          "content": "A teammate's last pipeline commit moved the exit back to the jurors, who now call it once the critique comes back clean, and the critic no longer has the tool at all. So the loop in the repository isn't quite the one I left, and nothing in the repository compares the two. The same commit also added the LightRAG lookup before the juries, the web search fallback and the fifth jury. [Final pipeline commit](https://github.com/lcwlouis/techjam-2025/commit/44bc248)"
        },
        {
          "type": "text",
          "content": "Having a critic does give each report a place to be challenged, and the strict JSON with source IDs lets a reviewer go from a conclusion back to the clause behind it. Then again, five juries reading the same few documents can all start from the same wrong assumption, and the judge only merges what it's given, so the number of agents doesn't by itself say anything about how reliable the verdict is."
        }
      ]
    },
    {
      "id": "limits",
      "title": "Where it ended",
      "navTitle": "Outcome and limits",
      "blocks": [
        {
          "type": "text",
          "content": "We submitted JurAI to TechJam 2025 and didn't place, and the repository stops at the submission. We never measured it against human legal reviews, so the README's line about first-pass reviews in minutes rather than weeks is a hope rather than a result, and so is anything about accuracy. Whether a verdict holds up depends on whether the right statute is in the store at all, how good that text is, and whether a model went beyond what its evidence supports."
        },
        {
          "type": "text",
          "content": "If I picked it up again, the first thing would be a small set of features with verdicts written by someone who knows the law, to see how often the juries and the judge agree with them. After that, a review step before anything goes into the past-verdict store, so the precedent the system learns from has been checked by a person first."
        }
      ]
    }
  ],
  "repository": "https://github.com/lcwlouis/techjam-2025",
  "cover": "/images/projects/banners/jurai.webp",
  "coverAlt": "California SB-976 sections 27001–27002, one of the legislation files JurAI searched, set as a typewritten page with terms that also appear as entities in its knowledge graph of past verdicts highlighted in green (addictive internet-based service or application, Attorney General, parental consent)."
};

export default project;
