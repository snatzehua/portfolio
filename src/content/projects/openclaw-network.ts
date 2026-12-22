import type { Project } from "../types";

const project: Project = {
  "slug": "openclaw-network-mapping",
  "title": "OpenClaw for Network Mapping",
  "summary": "An Obsidian-based exploration of remembering people, conversations and the connections between them.",
  "publishedAt": "2026-10-29",
  "period": "2025–2026",
  "role": "Personal project",
  "status": "Archived",
  "tags": [
    "Knowledge management",
    "Obsidian",
    "Automation"
  ],
  "cover": "/images/projects/banners/openclaw-network-mapping.webp",
  "coverAlt": "An illustrative cover: a faceted surface of dark blue-black volcanic glass, a nod to Obsidian, with sixteen softly glowing points joined by fine green threads, like people connected across a set of notes.",
  "outcome": "The work reached early implementation and testing, with review of automated note changes as the main design concern.",
  "aiGenerated": true,
  "sections": [
    {
      "id": "problem",
      "title": "More than a contact card",
      "blocks": [
        {
          "type": "text",
          "content": "I meet a fair few people while travelling and through people in the industry I've been learning from, and the bit I kept wanting to hold onto wasn't really their contact details so much as the context around them, like where we met, what we ended up talking about and how that connects to someone else I know or an idea I'd been thinking about. A contact list is fine for the first part, but it doesn't have much room for the rest."
        }
      ]
    },
    {
      "id": "approach",
      "title": "A vault, not a form",
      "blocks": [
        {
          "type": "text",
          "content": "Obsidian made sense as the home for it because notes can link to each other freely, so a person, a conversation and a topic can all point at one another without me having to squeeze every relationship into the fields of a fixed contact form. The catch is that all of that linking is upkeep, and playing around with OpenClaw and an Obsidian plugin got me looking at whether some of it could be automated while keeping the notes as loose as they were."
        }
      ]
    },
    {
      "id": "tradeoffs",
      "title": "Review before rewrite",
      "blocks": [
        {
          "type": "text",
          "content": "The part I was most wary of was what an automated change does to the original context. A notebook like this is only useful if I can trust what's in it, so a suggested connection had to be something I could understand and check before it touched the notes, because one wrong link or a quietly rewritten detail from a conversation would make the whole thing less useful than having no automation at all."
        }
      ]
    },
    {
      "id": "progress",
      "title": "Where I left it",
      "blocks": [
        {
          "type": "text",
          "content": "The work got as far as early implementation and testing before I archived it, so I can't say much yet about whether the workflow actually made connections easier to maintain while keeping the original conversation context intact, which was the whole point of trying it."
        },
        {
          "type": "text",
          "content": "If it does get picked up again, the sensible place to start would be a small workflow where every proposed change gets inspected before it lands, which would at least show whether the connections it finds are worth having before automating any more of the upkeep."
        }
      ]
    }
  ]
};

export default project;
