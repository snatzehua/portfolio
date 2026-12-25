import type { WritingEntry } from "../types";

const entry: WritingEntry = {
  "slug": "icpc-2026-online-challenge-2",
  "title": "ICPC 2026 Online Challenge 2",
  "subtitle": "Multi-Agent Collaboration Routing",
  "publishedAt": "2026-12-25",
  "period": "DEC 2026",
  "summary": "Putting a team of AI agents in the best order under a token budget: a cost-based starting order, a fast local search and a repair step for orders that cost too much.",
  "body": "The second ICPC 2026 Online Challenge, sponsored by Huawei, ran for two weeks in December. It had a single problem: choose the order in which a team of AI agents should work. You can read the full problem [on Codeforces](https://codeforces.com/contest/2291/problem/A). AI tools were allowed, and I built my solver with Codex. This is how it works.",
  "sections": [
    {
      "id": "the-problem",
      "title": "The problem",
      "blocks": [
        {
          "type": "text",
          "content": "Each agent reads everything written before it, then adds its own output. An agent that writes a lot makes every later agent more expensive, so the same team can cost very different amounts depending on the order. Some handoffs between agents also help the result, while others add risk."
        },
        {
          "type": "text",
          "content": "A good order has helpful, low-risk handoffs and a low token bill. It also has to follow some hard rules: certain agents must come before others, each agent has a range of positions it can take, and an order that goes over budget scores nothing."
        },
        {
          "type": "image",
          "src": "/images/writing/icpc-challenge-2-1.webp",
          "width": "half",
          "alt": "Chart of 60 agents, one per row, each with a bar for its allowed positions and a dot for its chosen position. The dots run diagonally from top left to bottom right.",
          "caption": "A 60-agent example I generated, with the order the solver chose",
          "technical": true
        },
        {
          "type": "text",
          "content": "My larger test cases have 500 agents, which is far too many orders to try one by one. The solver gives itself 4.4 seconds to find the best one it can."
        }
      ]
    },
    {
      "id": "a-legal-order",
      "title": "Starting with a legal order",
      "blocks": [
        {
          "type": "text",
          "content": "The first step is any order that follows the position rules. The solver fills positions from first to last. At each one, it checks whether a group of agents is about to run out of room. If five agents must all finish within the next five positions, the next agent has to come from those five."
        },
        {
          "type": "text",
          "content": "Among the agents it can pick, it prefers a low ratio of output length to input price. Agents that write little go early because they add little for others to read. Agents that are expensive to feed also go early, while there is less to read."
        }
      ]
    },
    {
      "id": "improving-the-order",
      "title": "Improving the order",
      "blocks": [
        {
          "type": "text",
          "content": "From there, the solver makes small changes and keeps the ones that raise the score. It moves blocks of one to three agents, or swaps two agents that aren't next to each other. When nothing helps, it shuffles its best order slightly or builds a new one, then carries on."
        },
        {
          "type": "text",
          "content": "This only works if each change is quick to check. Suppose two neighbouring blocks, $A$ and $B$, trade places. Everyone after them still reads the same amount, so only the cost between the two blocks changes. With $O$ as a block's total output and $P$ as its total input price, the change in cost is $O_B P_A - O_A P_B$."
        },
        {
          "type": "image",
          "src": "/images/writing/icpc-challenge-2-2.webp",
          "width": "full",
          "alt": "Diagram of block A and block B trading places between the earlier and later agents, with the three handoffs around them marked.",
          "caption": "Swapping two neighbouring blocks changes only three handoffs",
          "technical": true
        },
        {
          "type": "text",
          "content": "Running totals give those sums straight away, and only three handoffs need rescoring. The solver can judge a move without going through all 500 agents again."
        }
      ]
    },
    {
      "id": "over-budget",
      "title": "When the order costs too much",
      "blocks": [
        {
          "type": "text",
          "content": "Sometimes the starting order is over budget. Any affordable order beats one that isn't, so the solver first looks only for lower cost. If small moves get stuck, it takes 13 positions at a time and finds the cheapest legal arrangement of the agents in them, using dynamic programming over subsets."
        },
        {
          "type": "text",
          "content": "This matters when a cheap agent is stuck behind an expensive one. Picking the cheapest agent at each step keeps putting off the expensive one, along with everything waiting for it. I made a test case around that trap, and the starting order goes over budget on it every time."
        }
      ]
    },
    {
      "id": "testing-it",
      "title": "Testing it",
      "blocks": [
        {
          "type": "text",
          "content": "With ten agents or fewer, the solver can simply try every legal order. To test the search itself, I turned that off and compared it with the true best answer on 32 small cases, and it matched all of them. A debug build also recalculated the full cost and handoffs for every move it considered, and the quick formulas agreed across 88 runs."
        },
        {
          "type": "text",
          "content": "I then compared the starting order with the final one on six kinds of 500-agent case, using four random seeds for each."
        },
        {
          "type": "image",
          "src": "/images/writing/icpc-challenge-2-3.webp",
          "width": "full",
          "alt": "Bar chart of mean scores before and after search. Any position allowed: 24.9 to 51.4. One strong high-gain route: 66.9 to 98.5. One strong low-risk route: 51.9 to 85.2. Tight position windows: 15.8 to 29.3. Only the cheapest order fits: 14.9 for both. Cheapest-first goes over budget: no score to 15.0.",
          "caption": "Starting order against final order on my own generated cases",
          "technical": true
        },
        {
          "type": "text",
          "content": "The search roughly doubled the score when agents could go anywhere, and it found an affordable order in all four cases that started over budget. Where only the cheapest order fits the budget, the starting order is already the answer and there is nothing left to improve."
        },
        {
          "type": "text",
          "content": "These are cases I generated, so they show how much the search adds to its own starting point. They aren't contest scores. The solver also has a clear weak spot: if the rules are tight enough, it can run out of time before it finds an order within budget, and that would score zero."
        }
      ]
    }
  ],
  "tags": [
    "Optimisation",
    "Puzzles"
  ]
};

export default entry;
