import type { Project } from "../types";

const project: Project = {
  "slug": "stashpa",
  "title": "StashPA — Personal AI Assistant",
  "summary": "A Telegram assistant I built to save useful links and videos with enough context to remember them later.",
  "publishedAt": "2026-11-15",
  "period": "2026",
  "role": "Personal application project",
  "status": "Completed",
  "tags": [
    "Python",
    "Claude API",
    "Telegram",
    "AWS Lambda",
    "Whisper"
  ],
  "outcome": "The link-saving and video-processing workflow was deployed on AWS Lambda, with a separate worker for the slower processing.",
  "sections": [
    {
      "id": "problem",
      "title": "The things you find while scrolling",
      "blocks": [
        {
          "type": "text",
          "content": "I built StashPA around the useful things that turn up while scrolling on a phone. A saved link is easy enough to collect, but it still leaves you with the job of remembering what was in it, so the idea was a Telegram bot I could just send a link to, which would work out what the post was actually about, give it a proper title and summary, and file it somewhere I could look through later."
        },
        {
          "type": "text",
          "content": "That somewhere ended up being Notion. The requirements I wrote at the start went through a few options: Obsidian didn't have a clean API, Airtable felt too much like a spreadsheet and Supabase had no built-in way of looking at the data, whereas Notion has a REST API for the writes and its own gallery and table views for the reading, so I didn't need to build a frontend at all. The scope was one user (me), with Instagram, TikTok and YouTube as the sources, and an API bill the plan put at under $2 a month, which is an estimate from the plan rather than a figure I'm quoting from a bill."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain why Telegram was chosen as the way to send links in, rather than saving straight into Notion from the phone or building a small app."
        }
      ],
      "navTitle": "Motivation"
    },
    {
      "id": "briefing-detour",
      "title": "Briefly a briefing bot",
      "blocks": [
        {
          "type": "text",
          "content": "It didn't actually start as a link saver. The first version, on 25 May 2026, was a /briefing command that pulled my Google Calendar events and formatted them into a Telegram message grouped by day, running locally with polling since that needed no public URL. Later that same day I swapped the slash commands for a Claude agent, on the basis that plain language suits a personal assistant better than a set of rigid commands, and added Gmail and Google Maps tools so the briefing could pick up unread emails as well."
        },
        {
          "type": "text",
          "content": "Then, still the same day, I took Gmail and Calendar back out. The changelog is fairly blunt about why: a daily briefing was something Claude.ai's own integrations could already do without me building anything, and the part nobody was doing for me was the link stashing, so the scope came down to that and the briefing went onto the under-consideration list, where it has stayed since. The Maps tool survived, since saved places were going to need it anyway."
        }
      ]
    },
    {
      "id": "workflow",
      "title": "Sending a link to the bot",
      "blocks": [
        {
          "type": "text",
          "content": "After that pivot, the Telegram side is just a relay. Every message goes to a Claude agent (Sonnet 4.6) along with up to the last 20 messages of the conversation, and the agent loops, calling whatever tools it wants and feeding the results back in, until it has a reply to send. The tools sit in a registry where each one is a file with a schema and a handler, so adding one is a new file plus one line, and by the end there were five of them: fetch a link, save it to Notion, look a place up on Maps, and list or recategorise existing entries."
        },
        {
          "type": "text",
          "content": "Most of the actual behaviour lives in the system prompt rather than in code. When a link comes in the agent fetches it, and if it's food or travel and about one specific place (not a list post) it looks the place up on Maps and attaches the Maps link, then saves once. The prompt is quite particular about titles, asking for “Crispy smashed potatoes with garlic butter” rather than “Cooking video”, and list posts get one bullet per item instead of a paragraph. Each entry gets a primary category for what it's about (Food, Travel, Skincare, Photography & Video or Lifestyle) and an optional secondary one for how it's presented (Tutorial, Recommendation or Inspiration), and if nothing fits the agent is told not to guess and to ask me whether to add a new category or file it under Lifestyle. Saving checks the URL against the inbox first, so sending the same link twice just gets “Already in your stash.” back."
        },
        {
          "type": "text",
          "content": "That category setup is a change from the original plan, which had a separate Notion database per category, each with its own view. What got built is a single inbox database with category properties, and the agent can go back through it and suggest new categories, waiting for me to confirm unless I've told it to just get on with it."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain why the per-category Notion databases in the original plan became one inbox with primary and secondary category properties."
        }
      ],
      "navTitle": "Agent workflow"
    },
    {
      "id": "implementation",
      "title": "From a message to a saved note",
      "blocks": [
        {
          "type": "diagram",
          "title": "From a shared link to a saved note",
          "steps": [
            {
              "label": "Telegram message",
              "detail": "Pass the link to the Python agent and tool registry."
            },
            {
              "label": "Fetch once",
              "detail": "Retrieve metadata or download the video."
            },
            {
              "label": "Extract context",
              "detail": "Use frames, optional transcription and model passes."
            },
            {
              "label": "Save the record",
              "detail": "Store a title, summary, platform, date and source URL."
            }
          ],
          "caption": "Ordinary links use metadata; videos add the extraction steps. If retrieval fails, the original URL can still be kept."
        },
        {
          "type": "text",
          "content": "Fetching is where most of the work is. For Instagram, TikTok and YouTube the bot first follows any redirects to get the real URL, because a TikTok photo post only shows itself as one once resolved, and those go to gallery-dl rather than yt-dlp. Everything else goes through yt-dlp into a temporary folder, and whatever lands there decides the path: a video, a slideshow of several images or a single image."
        },
        {
          "type": "text",
          "content": "For a video, ffmpeg reads the duration and pulls up to four frames, one from the middle of each equal slice of the clip, and separately strips the audio down to 16 kHz mono for Whisper's base model. Whisper is optional on purpose, since it drags PyTorch in with it, so if it isn't installed the transcript is just skipped. The frames (or slides), the caption and any transcript then go to Claude Haiku for a topic, a summary and a description of each frame, and a second, shorter Haiku call pulls places, products, people and hashtags out of that. The changelog has the vision pass on Sonnet, but the code as it stands runs both passes on Haiku 4.5, while the standalone social-parser script in the same repo (the same download, extract and analyse steps from the command line, printing the token cost of each call) still uses Sonnet for vision."
        },
        {
          "type": "text",
          "content": "All of that comes back to the agent in one go, frames included, so it writes the final title and description with the whole picture rather than off a thumbnail. Metadata and images used to be separate tool calls, which meant downloading the video twice, so they were folded into a single fetch. If the download or parsing fails, or the link isn't from one of the three platforms, it falls back to the page's Open Graph title, description and image, saves with that, and adds a line to the reply saying it only got basic info. The last change, on 4 June, was cover images: the thumbnail URL goes through to become the Notion page cover for the gallery view, and the tool description tells Claude to leave it out when the thumbnail looks like a profile picture or a logo, since on Instagram it's sometimes just the uploader's avatar."
        }
      ],
      "navTitle": "Video processing"
    },
    {
      "id": "deployment",
      "title": "The slower part runs separately",
      "blocks": [
        {
          "type": "text",
          "content": "Running locally meant the bot was a process on my machine, and the repo even has a small helper just for killing stray copies of it, since two instances polling at once gets you a Conflict error from Telegram. Towards the end of May I moved it onto AWS."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain what prompted the move from a locally run bot to AWS Lambda, and why Lambda rather than a small always-on server."
        },
        {
          "type": "text",
          "content": "The deployed version has two Lambdas behind an API Gateway HTTP API. The webhook one is a plain zip that takes the Telegram update, invokes the worker asynchronously and returns 200 straight away, and the worker is a Docker image pushed to ECR, with ffmpeg installed, that sends an “On it...” message with a shortened version of the link, runs the agent and then sends the actual reply. Splitting it this way lets the webhook answer Telegram immediately while the worker takes however long a video needs. The worker also ignores any chat that isn't mine, and turns the more likely failures (rate limits, timeouts, Notion errors) into a short message rather than going quiet."
        },
        {
          "type": "text",
          "content": "The webhook has a second route as well, /shortcut, for an iOS Shortcut that posts a URL along with a shared secret. It wraps the URL up as if I'd sent it from my own Telegram chat and hands it to the same worker, so saving from the share sheet goes down exactly the same path."
        },
        {
          "type": "text",
          "content": "A couple of things didn't quite make the move. Whisper is still commented out of the requirements the image is built from, so the deployed worker skips transcription and works from frames and captions only, and the conversation history the agent keeps is just a dictionary in memory, so it only lasts as long as a given Lambda container stays warm. For one link at a time that hardly matters, but the recategorising flow, where it proposes changes and waits for me to say yes, relies on my reply reaching the same warm container."
        }
      ],
      "navTitle": "Lambda deployment"
    },
    {
      "id": "limits",
      "title": "Where it runs into limits",
      "blocks": [
        {
          "type": "text",
          "content": "Lambda caps a single run at 15 minutes, so a video's download, frame extraction and two model calls have to fit inside that, and there's only so much the bot can get out of whatever a platform makes available. If fetching fails it still saves the original URL with whatever Open Graph data there is, so the link at least isn't lost. Cover images are only links to the platform's image servers, which for Instagram and TikTok may expire after days or weeks; I decided that was fine for personal use and left copying them to S3 as a later option. The duplicate check also compares the URL exactly, so the same post shared through two differently formatted links would be saved twice."
        },
        {
          "type": "text",
          "content": "Some of the plan never got built. The /setinstructions command for changing the classification rules without redeploying, and a search for asking the stash things in plain language, are still sitting in the planned features, and while the agent can list entries, it only does that to recategorise them. The last recorded change is the cover images on 4 June."
        },
        {
          "type": "text",
          "content": "[missing evidence] Add any record of how much StashPA was used, how often its titles or categories needed correcting, or what it cost per month; without it this page describes the pipeline, not how well it worked."
        },
        {
          "type": "text",
          "content": "[missing current status] State whether the Lambda deployment is still running or was taken down, and why work stopped after June 2026."
        }
      ],
      "navTitle": "Limitations"
    }
  ],
  "cover": "/images/projects/banners/stashpa.webp",
  "coverAlt": "A fanned pile of blank index cards across the banner, with one card in green: an abstract picture of saving things to come back to."
};

export default project;
