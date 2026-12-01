import type { Project } from "../types";

const project: Project = {
  "slug": "room",
  "title": "Room",
  "summary": "A plugin we built so teammates’ coding agents can see each other’s work before it reaches a merge.",
  "publishedAt": "2026-11-15",
  "period": "2026",
  "role": "Team hackathon project · Network dashboard",
  "status": "Completed",
  "tags": [
    "TypeScript",
    "MCP",
    "Yjs",
    "Node.js"
  ],
  "outcome": "We placed third at the AI Tinkerers × OpenAI hackathon. I built the live Network view and wrote the submission.",
  "sections": [
    {
      "id": "section-be7cc124-a957-4e0f-a454-fb87a31c3f3d",
      "title": "History",
      "blocks": [
        {
          "type": "text",
          "content": "On my flight home from Europe, I got a message from [a good friend of mine](https://www.rohanjk.xyz/) asking me to join him for a hackathon the next day. As jet-lagged and haggard as I was, I figured it'd be good to hit the ground running, especially since I had more or less been on vacation in Europe for 6 months. So I said yes."
        },
        {
          "type": "text",
          "content": "Neither of us had much experience working with other people at the time, so our workflows, especially with agents, were pretty much our own. Most hackathon proofs of concept are fairly linear too, so working at the same time as someone else usually means working on something downstream of them. "
        },
        {
          "type": "text",
          "content": "That was a different hackathon, and you can find that project [here](/projects/careersphere)."
        },
        {
          "type": "text",
          "content": "Understandably, there were times when we weren't as productive as we could have been, and I'd often find myself waiting on something upstream before I could make my own changes. So when we signed up for another hackathon [with our other friend](https://www.linkedin.com/in/hrishikesh-sathyian/), it was only natural that we gravitated towards this problem."
        },
        {
          "type": "image",
          "src": "/images/projects/uploads/room/306ce00c6c65dab363ee911cd210826331415bc3d99ae168c2ffa044b9713045.webp",
          "dimensions": {
            "width": 1320,
            "height": 1760
          },
          "caption": "Conditions of one of my first hackathons with friends in Jan 2025, where we spent 4 hours resolving a merge conflict pre-AI"
        },
        {
          "type": "text",
          "content": "We'd had our fair share of merge conflicts and upstream blockers by then, so we were genuinely intrigued by the idea of agents sharing context and talking to each other while making changes at the same time, especially when something upstream changes mid-implementation and everything downstream has to adjust to it."
        }
      ]
    },
    {
      "id": "problem",
      "title": "Two files, one assumption",
      "navTitle": "The coordination problem",
      "blocks": [
        {
          "type": "text",
          "content": "In the demo we planned for the AI Tinkerers × OpenAI hackathon, one coding agent was changing how an order represented its customer while another was adding coupons. They worked in separate Git clones and edited different files, so Git could merge both patches cleanly, even if the coupon code expected a customer object and the order model still returned a string."
        },
        {
          "type": "text",
          "content": "The awkward part was that the order agent could change its mind halfway through. Both agents would want to know what an order would eventually look like, but the coupon agent could already be writing against yesterday’s answer. We built Room so that conversation could happen while the changes were still sitting on each developer’s machine."
        }
      ]
    },
    {
      "id": "system",
      "title": "Before either agent commits",
      "navTitle": "How Room works",
      "blocks": [
        {
          "type": "text",
          "content": "Each developer joined the same room from their own clone. A local process watched their files and published a view of their uncommitted edits against a known Git revision. Through the plugin, an agent could also declare which interface it intended to change, so a plan like “keep customer as a string” could reach a teammate before there was a single changed line to show them."
        },
        {
          "type": "text",
          "content": "Room used a live index of symbol definitions and references to find code that depended on a declaration, so if the order agent revised its plan, Room could pass the revision on to whichever agent was working on a consumer. Either developer could then preview the combined edits and run the relevant tests in a temporary checkout, without touching their own working files. [Hackathon README](https://github.com/rohanz/room/blob/db41d87d/README.md)"
        },
        {
          "type": "image",
          "src": "/images/projects/room-v2-redesign.png",
          "alt": "Room’s file viewer showing the participants, file changes and activity timeline from a two-agent run.",
          "caption": "The file view from an early two-agent run. My work was on the Network tab, which showed how one participant’s changes related to other files."
        }
      ]
    },
    {
      "id": "my-contribution",
      "title": "Whose dependencies matter",
      "navTitle": "The Network view",
      "blocks": [
        {
          "type": "text",
          "content": "My part was the Network view in the browser dashboard. The first version showed a participant’s changed files and the code they depended on. I then brought declared interface changes into the same view, since someone could announce a change before editing anything or edit before announcing it, and the view needed to tell those two apart."
        },
        {
          "type": "text",
          "content": "Selecting a participant anchored the graph on their edits and claims. Blue marked an actual edit, purple a declared interface change, and a file with both got a split fill. I kept red for potential downstream impact, so someone working on checkout could trace a pricing change that might affect them without every other pricing consumer in the repository lighting up as well. [Participant-focused graph implementation](https://github.com/rohanz/room/commit/28201c2d)"
        }
      ]
    },
    {
      "id": "graph-implementation",
      "title": "Follow the price quote",
      "navTitle": "Checking the graph",
      "blocks": [
        {
          "type": "text",
          "content": "One of my tests uses a small chain. Pricing defines a function called quote_total, checkout calls it, and receipts use the checkout summary. If the pricing agent declares a change to what quote_total returns, checkout is directly exposed and receipts are one step further away. If it declares a rename for a different function in the same pricing file, that same route should stay quiet."
        },
        {
          "type": "text",
          "content": "The tests also cover circular dependencies, declarations on files the index hasn't seen yet, and switching between participants. They pin down which paths the dashboard highlights, but since the index infers references, a highlighted path is somewhere for the developer to look rather than proof that anything broke, and whether the combined code still works is a job for its own tests. [Network model tests](https://github.com/rohanz/room/blob/db41d87d/packages/web/src/network-model.test.ts)"
        },
        {
          "type": "text",
          "content": "To see how the layout held up with more on screen, I added a synthetic 168-file commerce project. Compact nodes kept the labels visible, previews carried the extra detail, and zoom let the graph fit whatever space it had. The fixture was only there to exercise the interface; we used the smaller Python shop for the behavioural example. [Commerce fixture](https://github.com/rohanz/room/blob/db41d87d/packages/web/scripts/seed-scale.ts)"
        }
      ]
    },
    {
      "id": "scope",
      "title": "After the hackathon",
      "navTitle": "Outcome and scope",
      "blocks": [
        {
          "type": "text",
          "content": "We placed third at the AI Tinkerers × OpenAI hackathon. Alongside the Network view, I worked on the README and wrote the submission around the order-and-coupon example. My teammate kept developing Room afterwards, so what's described here is the hackathon version. [Hackathon submission](https://github.com/rohanz/room/blob/db41d87d/docs/submission.md)"
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/room.webp",
  "coverAlt": "Illustrative glass rooms: two translucent isometric rooms, one Room blue and one clay, overlap on a lit shared floor where their contexts meet, with the lowercase wordmark room. in navy at the bottom left.",
  "repository": "https://github.com/rohanz/room"
};

export default project;
