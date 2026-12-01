import type { Project } from "../types";

const project: Project = {
  "slug": "hack4good-marketplace",
  "title": "Hack4Good — Voucher Marketplace",
  "summary": "A team hackathon prototype connecting a voucher marketplace with the inventory and approvals behind it.",
  "publishedAt": "2026-10-30",
  "period": "2025",
  "role": "Team hackathon project",
  "status": "In progress",
  "tags": [
    "Next.js",
    "FastAPI",
    "Firebase"
  ],
  "outcome": "We had working administrator pages for users, inventory, auctions and voucher approvals, while the participant purchase and bidding screens never got as far as saving anything.",
  "sections": [
    {
      "id": "problem",
      "title": "Both sides of the marketplace",
      "navTitle": "Marketplace workflow",
      "blocks": [
        {
          "type": "text",
          "content": "Hack4Good 2025 had us building, over roughly a week in January 2025, a voucher marketplace with two kinds of users. Participants hold voucher points and spend them in an online minimart or on auction items, and administrators look after the accounts, the stock, the auctions and the requests that come out of all that spending. The participant side is the part you'd demo, but nearly every button on it is supposed to end up on somebody's desk on the admin side, so the handover between the two is really what the app is about."
        },
        {
          "type": "text",
          "content": "[missing problem context] Describe the brief we were given and how the partner handled vouchers, stock and redemptions before the hackathon, so a reader understands what the marketplace was meant to replace or simplify. Only include what can be said publicly about the partner."
        }
      ]
    },
    {
      "id": "implementation",
      "title": "Two front ends, one database",
      "navTitle": "Architecture",
      "blocks": [
        {
          "type": "text",
          "content": "We built a single Next.js app with participant pages under one route and administrator pages under another. Sign-in went through Firebase (a Google pop-up), and a FastAPI backend sat between the app and a Supabase database with tables for users, products, the individual items people were owed, voucher inflows and outflows, and auction listings. Firebase is only doing the login here, so most of what the pages show comes out of Supabase through the backend."
        },
        {
          "type": "text",
          "content": "The administrator pages are where most of the backend ended up. An admin can add a participant with a starting balance of voucher points, edit names and points later, browse and edit the inventory (with a filter for anything under five in stock), add a product, list and close auctions, approve requests and pull up a report on a date range. One honest detail is that the sign-in page sent everyone to the admin landing page after logging in, and the backend endpoints didn't check who was calling, so the split between participants and administrators existed in the URL structure rather than in any permission check."
        }
      ]
    },
    {
      "id": "my-part",
      "title": "My corner of it",
      "navTitle": "My contribution",
      "blocks": [
        {
          "type": "text",
          "content": "Going by the commit history, my share was mostly on the participant side. I restyled the sign-in page (it took a revert and a “second attempt” to land), put together the first participant pages for the home menu, minimart, auction and transaction history, and then wired two of them up to the backend. For the minimart I added endpoints that list the products, filter them by category and attach a public image URL from Supabase storage where a product has one. For transaction history I added an endpoint that pulls a participant's voucher inflows and outflows, looks up who issued the points and what was bought, and merges the two into a single list sorted newest first."
        },
        {
          "type": "text",
          "content": "The transaction history page did end up showing real rows from Supabase, although it asked for one hard-coded participant ID instead of whoever was logged in, and a placeholder line at the bottom still told the reader to replace the fake transactions with data fetched from Supabase, which by then it already was."
        },
        {
          "type": "text",
          "content": "[missing contribution] Confirm which of these pieces were mine end to end, what else I worked on that the commit history doesn't show (design, data setup, the pitch), and why we prioritised the participant pages in the order we did, so this section reflects the actual split of work rather than commit authorship alone."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "Following an approval through",
      "navTitle": "Admin approvals",
      "blocks": [
        {
          "type": "text",
          "content": "The part of the system that does hang together runs through the items table, which records each thing a participant is owed and its status. When an administrator creates an auction, the backend adds a product flagged as an auction item with zero stock and zero price, plus an auction listing for it. Ending the auction marks it sold and inserts an item for the highest bidder with the status READY. That item then shows up on the admin's Pending Voucher Transactions page with an Approve button, approving it flips the status to REDEEMED, and the participant can see the change on their Pending Items page, which filters their items by status."
        },
        {
          "type": "text",
          "content": "Restocking was meant to feed the same queue. When an admin saves a new quantity for a product, the page also calls a status update that counts how many of that product's items are already READY and moves up to the remainder from RESTOCK to READY, so people waiting on something would be served once it came back in. The participant page's filter for those waiting items looks for the label “WAITING FOR RESTOCK” while the backend uses “RESTOCK”, so as written, that one button would probably have come up empty. We didn't write any tests, so nothing was going to point that out for us."
        }
      ]
    },
    {
      "id": "weekly-summary",
      "title": "Asking the minimart questions",
      "navTitle": "Admin reports",
      "blocks": [
        {
          "type": "text",
          "content": "The report page takes a start and end date and shows a pie chart of how many purchases fell into clothing, electronics, food and everything else, along with the five most purchased items over that range. Underneath there's a question box, which sends the same period's purchases and the current inventory to gpt-4o-mini through LangChain, with a prompt telling it to answer only from that data and treating a negative stock count as pre-orders. It would give an answer to something like which items are being pre-ordered most, but we never checked those answers against the underlying tables, so it is a working feature without much evidence about whether it was right."
        }
      ]
    },
    {
      "id": "bid-flow",
      "title": "A bid with nowhere to go",
      "navTitle": "Bidding flow",
      "blocks": [
        {
          "type": "text",
          "content": "Bidding is where the gap between the two sides was widest. The diagram below follows the bid path in a more structured backend package we set up early on, with its own routers, services and Firebase token checks, which the commit adding it described as “basic setup of the backend, requires testing”. The running app never mounted those routers though, since everything we actually used lived in one main FastAPI file, and the bid service calls a method for reading the auction that the class doesn't define, so this path was never run."
        },
        {
          "type": "diagram",
          "title": "The current bid path",
          "steps": [
            {
              "label": "Read auction",
              "detail": "Fetch the current amount and end time."
            },
            {
              "label": "Validate bid",
              "detail": "Require an active auction and a higher amount."
            },
            {
              "label": "Insert bid",
              "detail": "Save the bidder’s new offer."
            },
            {
              "label": "Update auction",
              "detail": "Write its new highest amount separately."
            }
          ],
          "caption": "The last two operations are separate writes in the inspected prototype, not an atomic transaction."
        },
        {
          "type": "text",
          "content": "Even if it had run, the bid is saved and the auction's highest amount is updated in two separate writes, so two people bidding at once could both pass the check against the old amount, and a failure between the writes would leave a bid on record that the auction doesn't reflect. Meanwhile the participant auction page shows placeholder products with a fixed $45 current bid and a countdown that always reads 2h 30m, and its Submit Bid button isn't connected to anything. So the admin's auction table reads a highest bid and bidder that nothing in the running backend ever writes, so ending an auction only had a winner to hand over if those columns had been filled in some other way."
        }
      ]
    },
    {
      "id": "scope",
      "title": "Where it stopped",
      "navTitle": "Prototype limits",
      "blocks": [
        {
          "type": "text",
          "content": "The last commit, on 17 January 2025, was more auction work, and that's roughly where the prototype stayed. The administrator side reads and writes the database properly, but the participant side mostly reads. Purchase Item and Request Item in the minimart only pop up a browser alert, the voucher balance in every participant header is a hard-coded 0.00, and nothing in the backend records a voucher outflow, so points are never actually deducted. To check a whole journey, from a participant spending points through to an administrator handing the item over, we'd still need a real purchase write that deducts points and reserves stock together, bidding that holds up when two requests arrive at once, and roles that the backend actually enforces."
        },
        {
          "type": "text",
          "content": "[missing evidence] Add how the hackathon ended for us, for instance what we demonstrated, any judging result or partner feedback, and whether anything was picked up afterwards, since the repository only shows the state of the code and the project is still marked as in progress."
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/hack4good-marketplace.webp",
  "coverAlt": "The Hack4Good marketplace’s own shopping-cart icon above the words “Hack4Good, Voucher marketplace” on deep teal, with two gold vouchers fanned off the right edge and a third, turned stub-right, bleeding off the bottom-left corner."
};

export default project;
