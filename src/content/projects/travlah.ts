import type { Project } from "../types";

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
  "aiGenerated": true,
  "sections": [
    {
      "id": "versions",
      "title": "Travel, lah",
      "blocks": [
        {
          "type": "text",
          "content": "Travlah! started out as Travla, an iOS trip planner my teammate and I built for NUS Orbital over the summer of 2024. The headline on our poster was “Travel Lah! with TRAVLA!”, so when the idea came back the following year as a Vue and Firebase web app for a course project, with a bigger team and trips you could share with friends, the name came back too, with an extra h."
        },
        {
          "type": "text",
          "content": "The pitch was simple enough. As regular travellers, we knew planning was a big part of any trip, and we wanted one app that could hold all of it, instead of a trip spread across notes, maps and spreadsheets where it's easy to end up going in circles. This page follows both versions, the mobile app first and then the web app, and I've kept them apart since they were built by different teams on different stacks, even if one clearly grew out of the other."
        }
      ]
    },
    {
      "id": "orbital",
      "title": "One app, one stop",
      "blocks": [
        {
          "type": "text",
          "content": "Travla organised a trip into days, and each day into timed events like a ride to the checkpoint, lunch or a massage, each with a location, a cost and a tag. We drew these as coloured banners rather than a calendar grid. The home screen showed the current trip and today's events, the Insights tab gathered the costs into a pie chart alongside a packing list and the accommodation with its nights and price per night, and the map showed where each day would take you."
        },
        {
          "type": "text",
          "content": "Most of the app side was mine. I started with the login, registration and password-reset screens on Firebase Auth in late May, then built the home screen, the trip and event banners, local storage, the profile page, accommodation, the map and finally the Insights screens, which went into the 24 July build we called our minimum viable product. My teammate built an Express and MongoDB backend with the API for storing users and trips online, and did the deployment testing for it. Google sign-in was on the list as well, but we dropped social logins when they turned out not to be supported by the standard Firebase Web SDK on Expo. The React Native Google sign-in library got us as far as the Google permissions screen, then failed to authenticate because it clashed with the Firebase setup we already had, and fixing that would have meant refactoring the whole app."
        }
      ]
    },
    {
      "id": "data-model",
      "title": "A trip in one object",
      "blocks": [
        {
          "type": "text",
          "content": "Everything belonging to a user lived in one UserData object, with their settings and a map of trips, where each trip held its days keyed by date, the events in each day, its accommodation and its miscellaneous costs. I added local storage with AsyncStorage at the end of June, which meant flattening that object into JSON to save it and rebuilding the maps and dates on the way back out, since JSON keeps neither."
        },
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
          "content": "Keeping the whole trip in one object made the screens fairly simple to write, since they all read from the same context, but it also meant every save was a save of everything, which matters once there's a second copy to keep in step with."
        }
      ]
    },
    {
      "id": "offline",
      "title": "Whoever saved last",
      "blocks": [
        {
          "type": "text",
          "content": "For the online copy, my teammate's backend stored users and trips in MongoDB through Express from the start of July, and that's still the version on the repository's main branch. In the last week of July I moved the app onto Supabase instead, on a separate branch that ends with our final 29 July build. Part of the reason it wasn't Firestore, sitting right next to our Firebase Auth, is that we'd set up Firebase in a rush for the first milestone and its initialisation wasn't available throughout the app, so using Firestore properly would have meant wrapping the configuration in a context and refactoring most of what we had."
        },
        {
          "type": "text",
          "content": "With Supabase, each copy of the user's data carries a last-updated time, one in AsyncStorage and one in a column beside the JSON on Supabase, and saving writes both. When the app loads it fetches the two copies and takes whichever is newer. If there's nothing online it uses the phone's copy, and if either timestamp is missing it falls back to the phone as well, so the trip stays usable without a connection."
        },
        {
          "type": "text",
          "content": "The catch is that it compares whole copies. If you edited a trip offline on one phone while the online copy changed somewhere else, the newer copy wins outright and the other edits are lost rather than merged. We knew about it at the time, and our README describes the worst case, where someone starts offline and the phone's copy overwrites the online one once the connection comes back. Rather than write something heavier that compared the two copies, we added a manual sync option on the profile page that pulls the online copy down (with a warning that it may delete local data), and left a smarter merge as future work."
        }
      ]
    },
    {
      "id": "maps",
      "title": "Red lines and cheap lookups",
      "blocks": [
        {
          "type": "text",
          "content": "Event locations came from Google Places autocomplete, which hands back a place's coordinates along with its details, so I saved those coordinates with the event instead of looking places up again whenever the map opened. To keep the Places bill down, the search box also waits for five characters and half a second without typing before it asks for suggestions."
        },
        {
          "type": "text",
          "content": "The map screen let you pick a trip and a day, then dropped numbered markers on each event and joined them with a red line in the order of the day. It's a straight line between stops rather than actual directions, but it was enough to see the shape of a day, or as the poster put it, whether you could cover more ground."
        },
        {
          "type": "text",
          "content": "The currency converter in Finances got a similar treatment. It tries a free exchange-rate API, then a mirror of it, then the last rates cached on the phone, and failing all of those a table of rates bundled with the app, so conversion still works offline, if a little out of date."
        }
      ]
    },
    {
      "id": "outcome",
      "title": "Reaching Apollo",
      "blocks": [
        {
          "type": "text",
          "content": "Before submitting, we sat two university students down with the final version, one who plans trips in detail and one who prefers quick planning, and had them explore on their own, work through a set of tasks, talk us through the app and then answer questions. That's two people, so it was more of a sanity check than a study, but it was useful. Both found the app mostly easy to use and both had trouble finding things at first, the trip planning feature for one and accommodation for the other. The detailed planner said the map sometimes didn't load properly and that data didn't always sync after losing the connection, which is more or less the weak spot described above, and the other asked for attraction suggestions and for sharing itineraries with friends."
        },
        {
          "type": "text",
          "content": "We finished Orbital at Apollo, the third of its four levels after Vostok and Gemini, with Artemis above it. The poster below has the main screens and the flow between them. The Supabase version sits on the repository's LMD branch. [Orbital repository](https://github.com/snatzehua/Orbital-2024-6177-Travla)"
        },
        {
          "type": "image",
          "src": "/images/travla.png",
          "alt": "The Travla Orbital poster: the Travel Lah! with TRAVLA! title, the project motivation, four feature panels for itineraries, today's events, trip insights and the route map, a screen-flow diagram and two phone screenshots of the Home and Trips screens.",
          "caption": "Original Travla Orbital project poster, including the app screens, workflow and technology stack."
        }
      ]
    },
    {
      "id": "problem",
      "title": "Round two, on the web",
      "blocks": [
        {
          "type": "text",
          "content": "In March 2025 the idea came back as our team project for BT3103, this time as a Vue web app on Firebase, built by four of us."
        },
        {
          "type": "text",
          "content": "Where Travla was for one person planning their own trip, Travlah leaned into planning with other people. A trip could be shared with other accounts by username and its costs split between the people on it, and alongside the itinerary there were pages for exploring destinations and attractions and a map that recommends nearby places within a distance you set and can route between consecutive events."
        },
        {
          "type": "text",
          "content": "The work split fairly cleanly. One teammate built the home, attraction, profile and support pages along with trip sharing, another built the map with its recommendations and routing, and another the first version of the expense pages and the login and Firebase setup. My part was the itinerary display and its event editing, the trip and event dialogs, restyling the login pages, the expense tracker in its final form, drag-and-drop for events, and deploying the app to Firebase Hosting."
        }
      ]
    },
    {
      "id": "implementation",
      "title": "One document per trip",
      "blocks": [
        {
          "type": "text",
          "content": "Each trip is a single Firestore document in an itineraries collection, holding its owner, the accounts it's shared with, the days and their events, and the expenses and payments as arrays. Sharing looks up a username, finds the matching account and adds it to the trip's shared list, and from then on the trip shows up for both people. Finding your trips is a bit blunt though. The itinerary page fetches every trip in the collection and keeps the ones you own or were shared on, which we left a note in the code about, since a Firestore query should really be doing that filtering."
        },
        {
          "type": "text",
          "content": "The two halves of the app also keep up with that document differently. The expenses view subscribes to it with a snapshot listener, so an expense someone else adds shows up without a refresh, while the itinerary view saves its changes and then fetches the trips again."
        }
      ]
    },
    {
      "id": "event-flow",
      "title": "Moving lunch to Wednesday",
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
              "detail": "Save the whole trip, then fetch it again; only the expenses view listens live."
            }
          ],
          "caption": "Expense and payment views use the same trip context. Live snapshots do not by themselves resolve competing edits."
        },
        {
          "type": "text",
          "content": "Events can be dragged within a day or across to another one, which I added with vuedraggable on our last day of commits, and editing an event's details opens a separate dialog. Either way, the event component only reports what happened, and the itinerary display, which holds the selected trip, applies the change and saves it. That kept each event from managing its own copy of the trip."
        },
        {
          "type": "text",
          "content": "The save itself writes the whole trip document back from the page's last fetch, and for itinerary edits the refresh in the diagram above is that re-fetch rather than a live snapshot. So if someone else changed the trip in the meantime, expenses included, the itinerary save would put the older version back. It's more or less Travla's newer-copy-wins problem again, just with more people around to trigger it."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "Who owes whom",
      "blocks": [
        {
          "type": "text",
          "content": "The expense tracker started as a set of separate pages a teammate built for trips, activity and who owes what. A few days before the end I folded those into one expenses view, with a dialog for adding an expense and another for paying someone back, both tied to whichever trip was selected. Each expense records who paid, the amount, a category, optionally the event it belongs to, and a split showing how much each person on the trip owes for it, and you can filter the list by category or by day."
        },
        {
          "type": "text",
          "content": "Balances are worked out from the current user's point of view. When you paid, everyone else's share counts towards what they owe you, and when someone else paid, your share counts towards what you owe them. Anything you've already paid them is taken off before the Settle Up button decides whether there's still something left to pay."
        },
        {
          "type": "text",
          "content": "The last day turned up three bugs. Each new share you owed someone replaced the running total instead of adding to it, so only your latest expense with each person counted; editing an expense while the list was filtered overwrote whichever expense sat at the same position in the full list; and the payment box only took whole numbers, so you couldn't pay anyone back in cents, which for an expense splitter is kind of the point. I fixed all three that afternoon."
        }
      ]
    },
    {
      "id": "scope",
      "title": "Where both stopped",
      "blocks": [
        {
          "type": "text",
          "content": "Travla stopped at the end of Orbital in July 2024, with the Supabase sync on its own branch, and Travlah's last commits are from 24 April 2025, the same day I deployed it and fixed the expense bugs above. Neither has had code changes since."
        },
        {
          "type": "text",
          "content": "Between them, the two versions plan a trip by day, put each day on a map and keep track of what it costs, and the web version lets a group do that together. What neither handles is two copies of a trip changing at once. Travla keeps the newer copy and Travlah writes whole documents, so in both a later save can quietly undo an earlier one, and the web version's sharing makes that more likely to happen. The obvious next step would be saving individual events and expenses as their own updates, or inside Firestore transactions, instead of the whole trip each time, and then actually testing two people editing the same trip."
        }
      ]
    }
  ],
  "repository": "https://github.com/snatzehua/bt3103-travlah",
  "cover": "/images/projects/banners/travlah.webp",
  "coverAlt": "The Travlah! wordmark in black, with a tick through the v, centred on a plain sand banner."
};

export default project;
