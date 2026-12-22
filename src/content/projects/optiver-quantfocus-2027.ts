import type { Project } from "../types";

const project: Project = {
  "slug": "optiver-quantfocus-2027",
  "title": "Optiver QuantFocus 2027",
  "summary": "Optiver's Performance Research challenge: programming a simulated low-latency trading chip to race competing devices for mispriced quotes.",
  "publishedAt": "2026-12-14",
  "period": "2026",
  "role": "Hiring assessment",
  "status": "In progress",
  "tags": [
    "Market microstructure",
    "Low-latency trading",
    "Simulation"
  ],
  "cover": "/images/projects/banners/optiver-quantfocus-2027.webp",
  "coverAlt": "Four lanes of monospace text on sand, like a clock-by-clock log of a market data line: mostly the word idle, broken by runs of quote field names (seq, len, type, bid price, bid quantity, ask price, ask quantity, symbol) in charcoal, and one order (len, type, symbol, side, qty, price) in green.",
  "outcome": "In progress; the submission is due 22 January 2027. The strategy and research write-up will be published after it is submitted.",
  "aiGenerated": true,
  "sections": [
    {
      "id": "challenge",
      "title": "The challenge",
      "navTitle": "Challenge",
      "blocks": [
        {
          "type": "text",
          "content": "QuantFocus is the take-home assessment for Optiver's Performance Researcher role, and the 2027 edition asks for a program for a Trading Processing Unit (TPU), a simulated low-latency device that reads live two-sided quotes clock by clock and can send orders before it has finished reading a quote. Competing TPUs chase the same opportunities, only the first order trades, and every message costs a fee, so the goal is to maximise edge minus fees, judged on out-of-sample data."
        },
        {
          "type": "text",
          "content": "This page covers the problem as the brief sets it out, since that part is the same for everyone who takes it. The strategy, research process and results stay unpublished until after the submission deadline (22 January 2027)."
        }
      ]
    },
    {
      "id": "market",
      "title": "One field per clock",
      "navTitle": "The market",
      "blocks": [
        {
          "type": "text",
          "content": "Everything in the simulation runs on a discrete clock. On every tick the input line carries either nothing (*idle*) or a single value, so a quote doesn't arrive all at once, it trickles in one field at a time in a fixed order: *seq*, *len*, *type*, *bid_price*, *bid_qty*, *ask_price*, *ask_qty* and finally *symbol*. Orders go back out the same way, one field per clock on the output line, as *len*, *type*, *symbol*, *side*, *qty* and *price*, and an order with the wrong length, type or side, or a quantity that isn't positive, just gets rejected."
        },
        {
          "type": "text",
          "content": "The trading idea itself is the simple part. The brief's own example is a quote bidding 10 for 3 contracts and asking 12 for 2: if the fair price (*theo*) is 9, you sell 3 contracts at 10 and net 3 dollars of edge. The catch is that competitors see the same quote, whoever gets their order in first trades, and second place gets nothing except the exchange's 25-dollar fee, which is charged for every message you send whether it trades or not. So an order has to be worth more than the fee before it's worth sending at all, and being right but second still costs you."
        },
        {
          "type": "text",
          "content": "That's what makes the clock-by-clock format interesting. Since the symbol is the last field of a quote, waiting until you know everything means you're deciding at the latest possible moment, and the brief makes a point of the TPU being fast enough to send orders before it's done reading a quote."
        }
      ]
    },
    {
      "id": "language",
      "title": "A language that runs once a tick",
      "navTitle": "The TPU language",
      "blocks": [
        {
          "type": "text",
          "content": "The TPU is programmed in its own small language rather than anything general-purpose. A program is a file of expressions that runs once every clock, after the TPU has read that clock's input, and whatever the last expression evaluates to (*data(value)* or *idle*) is registered to the output line and sent on the following clock. There's no state between runs except a key-value memory (*put* and *get*), along with a handful of list, arithmetic and logging operations, a way to read the current input field and its position in the quote, and *theo(symbol)* for a symbol's fair value."
        },
        {
          "type": "text",
          "content": "The brief comes with *take.tpu*, a starter program that stores each quote field as it arrives, compares the edge on both sides once the symbol comes in, and if the better side is worth more than the fee, queues up an order and sends it one field per clock. The brief describes it as working but unprofitable, which is a fair summary and also kind of the invitation."
        },
        {
          "type": "text",
          "content": "Everything runs in *tpu.html*, a single page that checks a program for syntax errors, runs it over a full day of test data to report trades and total PnL, shows the clocks around its first few orders, and prints whatever the program logged."
        }
      ]
    },
    {
      "id": "submission",
      "title": "What gets handed in",
      "navTitle": "Evaluation",
      "blocks": [
        {
          "type": "text",
          "content": "The test data has 4 symbols quoted over 500,000 clocks, and you can run a program against it as many times as you like. That's handy and also a bit of a trap, since the submitted program is scored on out-of-sample data that nobody gets to see, so anything tuned too closely to the one day you can test on is going to look better at home than it does in the evaluation."
        },
        {
          "type": "text",
          "content": "The submission is a zip of three things: the *.tpu* program, a PDF write-up of the strategy and research process of at most 3 pages, and an MP4 of at most 3 minutes explaining one part of the strategy or something interesting found along the way. The brief is quite explicit that it's looking for technical communication rather than video production, and that a selfie phone video is fine."
        }
      ]
    },
    {
      "id": "status",
      "title": "Held until January",
      "navTitle": "Status",
      "blocks": [
        {
          "type": "text",
          "content": "I started on the assessment in December 2026, and it's still in progress. I'm keeping the strategy, the research behind it and any results off this page until after the submission deadline of 22 January 2027."
        }
      ]
    }
  ]
};

export default project;
