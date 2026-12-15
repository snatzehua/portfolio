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
  "sections": [
    {
      "id": "challenge",
      "title": "The challenge",
      "navTitle": "Challenge",
      "blocks": [
        {
          "type": "text",
          "content": "The assessment asks for a program for a Trading Processing Unit (TPU), a simulated low-latency device that reads live two-sided quotes clock by clock and can send orders before it has finished reading a quote. Competing TPUs chase the same opportunities, only the first order trades, and every message costs a fee, so the goal is to maximise edge minus fees, judged on out-of-sample data."
        },
        {
          "type": "text",
          "content": "[gap] The strategy, research process and results stay unpublished until after the submission deadline (22 January 2027)."
        }
      ]
    }
  ]
};

export default project;
