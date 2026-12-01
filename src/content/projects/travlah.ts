import type { Project } from "../types";

// Merged on 30 November 2026 at the author's request: the Orbital mobile app (formerly the
// separate "travla" entry, now redirected here) and the later Vue/Firebase course app.
const project: Project = {
  "slug": "travlah",
  "title": "Travlah!",
  "summary": "Two versions of a travel planner: Travla, an iOS app my teammate and I built for NUS Orbital, and Travlah, a shared web planner our course team built around itineraries, maps and expenses.",
  "publishedAt": "2026-11-15",
  "period": "2024–2025",
  "role": "NUS Orbital · Team of two; course team project",
  "status": "In progress",
  "tags": [
    "React Native",
    "Expo",
    "TypeScript",
    "Supabase",
    "AsyncStorage",
    "Vue",
    "Firebase",
    "Maps"
  ],
  "outcome": "Travla reached Apollo level in NUS Orbital 2024. In Travlah, trip editing, place exploration and expense tracking work from the same shared itinerary data.",
  "sections": [
    {
      "id": "versions",
      "title": "Two versions of the trip planner",
      "blocks": [
        {
          "type": "text",
          "content": "This page covers both versions of the planner. Travla is the React Native mobile app my teammate and I built for NUS Orbital in 2024. Travlah is the later Vue and Firebase web app our course team built, which added shared planning and group expenses around the same trip."
        }
      ]
    },
    {
      "id": "orbital",
      "title": "The day’s plan, in one place",
      "blocks": [
        {
          "type": "text",
          "content": "My teammate and I built Travla for NUS Orbital. It organises a trip into days and timed events, puts the current plan on the home screen and lets you see the day’s route on a map, so the itinerary and the places it refers to stay together."
        }
      ],
      "navTitle": "Trip planning"
    },
    {
      "id": "offline",
      "title": "Keeping the trip available offline",
      "blocks": [
        {
          "type": "text",
          "content": "Trip data is kept in AsyncStorage on the phone and in Supabase online. Each copy has a last-updated time, and syncing picks the newer one, with handling for when one side has no copy yet. That lets the trip stay available without a connection."
        },
        {
          "type": "text",
          "content": "The simplicity comes with a tradeoff: picking the newer complete copy does not merge changes made in both places. Handling simultaneous edits properly would need a more detailed conflict-resolution approach."
        }
      ],
      "navTitle": "Offline sync"
    },
    {
      "id": "data-model",
      "title": "Representing a trip on the phone",
      "blocks": [
        {
          "type": "diagram",
          "title": "Trip structure and storage",
          "steps": [
            {
              "label": "Trip",
              "detail": "The shared context for the journey."
            },
            {
              "label": "Days and events",
              "detail": "Timed events supply the home view and daily map."
            },
            {
              "label": "Local copy",
              "detail": "AsyncStorage keeps the trip JSON available offline."
            },
            {
              "label": "Online sync",
              "detail": "Compare last-updated times with the Supabase copy."
            }
          ],
          "caption": "The newer whole copy wins. This is a sync decision, not a merge of simultaneous edits."
        },
        {
          "type": "text",
          "content": "The app uses React Native, Expo and TypeScript, with Firebase Auth for accounts."
        },
        {
          "type": "text",
          "content": "[missing contribution] Identify which parts of the mobile app you built and which were your teammate’s, especially the storage, synchronisation and maps work, so the technical account can distinguish your contribution from the team deliverable."
        }
      ],
      "navTitle": "App structure"
    },
    {
      "id": "maps",
      "title": "From the plan to the route",
      "blocks": [
        {
          "type": "text",
          "content": "Google Places and Geocoding supply the locations for events, and the map screen draws the route for the selected day. We kept calls to those APIs low to limit cost, and cached exchange rates for the travel utilities as well."
        }
      ],
      "navTitle": "Maps and APIs"
    },
    {
      "id": "outcome",
      "title": "The Orbital app",
      "blocks": [
        {
          "type": "text",
          "content": "We reached Apollo level in NUS Orbital 2024. The poster below shows the app screens and workflow. The sections after it cover the later Vue and Firebase version. [Orbital repository](https://github.com/snatzehua/Orbital-2024-6177-Travla)"
        },
        {
          "type": "image",
          "src": "/images/travla.png",
          "caption": "Original Travla Orbital project poster, including the app screens, workflow and technology stack."
        }
      ],
      "navTitle": "Orbital outcome"
    },
    {
      "id": "problem",
      "title": "The trip and everything attached to it",
      "blocks": [
        {
          "type": "text",
          "content": "Travlah brings destinations, attractions, the daily itinerary and group expenses into a Vue app. Those parts all refer to the same trip, so the planning and the costs can be kept together as the itinerary changes."
        }
      ],
      "navTitle": "Trip planning"
    },
    {
      "id": "implementation",
      "title": "Keeping the selected trip up to date",
      "blocks": [
        {
          "type": "text",
          "content": "Vue components handle the trip selection, daily events, maps and expense or payment records. Firebase manages authentication and Firestore data, with snapshot listeners updating the views when the selected itinerary changes."
        }
      ],
      "navTitle": "Implementation"
    },
    {
      "id": "decisions",
      "title": "Using the trip as the shared context",
      "blocks": [
        {
          "type": "text",
          "content": "The itinerary and expense views work from the same selected trip, which keeps an event or payment attached to the plan it belongs to. Editing dialogs are separate from the components displaying that state, so changing something and showing the current trip do not all sit in one component."
        }
      ],
      "navTitle": "Shared trip state"
    },
    {
      "id": "event-flow",
      "title": "Following an itinerary edit through the UI",
      "blocks": [
        {
          "type": "diagram",
          "title": "Following an itinerary edit",
          "steps": [
            {
              "label": "Selected trip",
              "detail": "Supply the current day and its event list."
            },
            {
              "label": "Edit or reorder",
              "detail": "The event component emits an action to its parent."
            },
            {
              "label": "Update itinerary",
              "detail": "Apply the changed event fields or ordering."
            },
            {
              "label": "Refresh views",
              "detail": "Firestore snapshots supply current saved trip data."
            }
          ],
          "caption": "Expense and payment views use the same trip context. Live snapshots do not by themselves resolve competing edits."
        },
        {
          "type": "text",
          "content": "Dragging can move events between day lists, while a separate dialog handles event fields. Keeping edits in the surrounding itinerary state avoids each event component managing its own version of the trip. Competing changes across accounts remain a case to check."
        },
        {
          "type": "text",
          "content": "[missing contribution] Add your part in the Vue application and the implementation choices you owned, so this team project can explain your work beyond the system’s overall behaviour."
        }
      ],
      "navTitle": "Editing flow"
    },
    {
      "id": "scope",
      "title": "The prototype so far",
      "blocks": [
        {
          "type": "text",
          "content": "The prototype connects the planning and expense workflows through Firebase. Collaboration across accounts, conflicting edits and recovery from interrupted updates are the cases that need further checking around those workflows."
        }
      ],
      "navTitle": "Prototype limits"
    }
  ],
  "repository": "https://github.com/snatzehua/bt3103-travlah",
  "cover": "/images/projects/banners/travlah.webp",
  "coverAlt": "The Travlah! wordmark rebuilt as lit amber dots on a charcoal dot-matrix board, like a departure display."
};

export default project;
