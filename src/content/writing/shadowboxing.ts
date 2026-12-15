import type { WritingEntry } from "../types";

const entry: WritingEntry = {
  "slug": "jane-street-puzzle-december-2026",
  "title": "Jane Street Puzzle December 2026",
  "subtitle": "Shadowboxing",
  "publishedAt": "2026-12-14",
  "period": "DEC 2026",
  "summary": "Five grids, four old puzzle types and a fifth grid that combines them: an AI-built scratchpad, a coded search for Spiral Region, and a phrase read in Morse.",
  "body": "December's puzzle is a photo of five paper grids and two handwritten notes, which you can see [here](https://www.janestreet.com/puzzles/current-puzzle/). I recognised Shut the Box in the bottom middle of the photo. I used AI to find the other three puzzle types in Jane Street's archive and pull up their rules. The December sheet had new grids, so finding the originals gave me a starting point for solving them.",
  "sections": [
    {
      "id": "getting-started",
      "title": "Getting started",
      "blocks": [
        {
          "type": "text",
          "content": "I asked AI to build a local HTML scratchpad for all five grids so I could work on screen, save my progress, mark borders, shade cells in different colours and add labels. I added a couple of requests as I went. For It's Symmetric 2, I wanted each clue to change colour as the product of its shaded runs changed. For Shut the Box, I coloured the cells according to which face I thought they belonged to and asked AI to fold my layout into a cuboid so I could inspect it."
        },
        {
          "type": "image",
          "src": "/images/writing/shadowboxing-1.webp",
          "width": "half",
          "caption": "Spiral Region in the scratchpad, with the finished shading from the solver",
          "technical": true
        },
        {
          "type": "image",
          "src": "/images/writing/shadowboxing-2.webp",
          "width": "half",
          "caption": "My Shut the Box face colouring, folded into a cuboid to inspect it",
          "technical": true
        },
        {
          "type": "text",
          "content": "I worked through Choco Banana, It's Symmetric 2 and Shut the Box myself using those tools. I also asked AI to compute and validate the numerical answers. Spiral Region was the one where I handed over the actual search."
        }
      ]
    },
    {
      "id": "spiral-region",
      "title": "Spiral Region",
      "blocks": [
        {
          "type": "text",
          "content": "I started with the 24 regions. If each contained n shaded cells, there had to be 24n shaded cells altogether. I tried to bound n by looking at how far a connected shape would have to reach to touch the corner regions. That suggested one cell per region was too few. I then tried narrowing down the possible centres of rotation and asked whether we could superimpose quarter-turn copies of the regions to force some cells."
        },
        {
          "type": "text",
          "content": "At that point I asked AI to code the search. The useful part of my idea was that, given a centre, choosing one cell also determines its three quarter-turn partners, so we could test each cell against a given centre and see if it lined up. Using that, we could narrow it down to one centre. The solver treated each group of four as a single decision, counted how many cells it contributed to each region, and required the whole shaded shape to be connected. Simply overlapping four regions wouldn't settle which cells to shade. The solver found six shaded cells per region, 144 in total, with the centre cell unshaded. AI also made a step-by-step replay and put the completed grid into the scratchpad."
        }
      ]
    },
    {
      "id": "connecting-the-grids",
      "title": "Connecting the four solutions to the fifth grid",
      "blocks": [
        {
          "type": "text",
          "content": "I spotted that the numbers in the sections of the 11 × 11 grid suggested which old puzzle belonged where, and connected those numbers to publication dates. I'd initially associated 9, 1 and 8 with the shapes of the digits in Spiral Region. The archive gave them a second meaning."
        },
        {
          "type": "image",
          "src": "/images/writing/shadowboxing-3.webp",
          "width": "half",
          "caption": "The fifth grid in the scratchpad, with the printed numbers in each section",
          "technical": true
        },
        {
          "type": "text",
          "content": "Upper right: 9/18, Spiral Region, September 2018."
        },
        {
          "type": "text",
          "content": "Upper left: 7/21, It's Symmetric 2, July 2021."
        },
        {
          "type": "text",
          "content": "Lower left: 7/2023, Choco Banana, July 2023, using the printed 7, 20 and 3."
        },
        {
          "type": "text",
          "content": "Lower right: Shut the Box, November 2025, by elimination. That section had no printed date."
        },
        {
          "type": "text",
          "content": "I initially tried lining up the printed numbers directly, but eventually realised it wasn't about the existing numbers so much as the number each box would take. What number could a cell that started blank have once I'd solved the puzzle? In Choco Banana, for example, every cell belongs to a region of known size, so I could treat any cell in a region of size 20 as a possible 20 clue. Anyway, we quickly figured out that it was the corners of the puzzles in each quadrant."
        },
        {
          "type": "text",
          "content": "That helped me place the crops. If I arranged the four solved grids around the middle, the corner of each one facing the middle supplied the shading for its section of the fifth grid. I transferred the shading in four colours, shared screenshots, and validated the placements."
        },
        {
          "type": "image",
          "src": "/images/writing/shadowboxing-4.webp",
          "width": "half",
          "caption": "The four corners in place over the fifth grid: shaded cells come from the solved grids, and only the marks in white cells are read",
          "technical": true
        }
      ]
    },
    {
      "id": "overlay-to-phrase",
      "title": "Getting from the overlay to a phrase",
      "blocks": [
        {
          "type": "text",
          "content": "I'd already suggested Morse and punctuation before I finished the overlay. The problem was deciding what to do with a horizontal bar, a vertical bar and a solid square when I could read the same cell both across and down. I also noticed the odd spelling at the end of the handwritten note. The punctuation in the notes made Morse worth revisiting."
        },
        {
          "type": "text",
          "content": "In hindsight, the clues were in the notes. For example, the three dots after “puzzle” supply an S, and the dot after “phras” supplies an E."
        },
        {
          "type": "text",
          "content": "We tried several readings and explored alternatives, including putting the letters of the notes into the grid. I asked AI to run possible combinations in Morse code. Other methods turned up phrases such as TOE TO TOE, but that didn't include the punctuation and was arbitrarily selected: TOE, TO and TOE were scattered through the puzzle. I then asked AI to run possible combinations in Morse code given the punctuation this time, which gave the final answer: GOOD-BYE, LEADERBOARD! or GOOD-BYE, LEADERBOARD."
        },
        {
          "type": "text",
          "content": "The final column had a vertical bar and a full stop. Ignoring the bar gives a full stop, and combining it with the full stop gives an exclamation mark, so I wasn't sure which was meant. I submitted both under two different emails, which technically isn't allowed since only your first answer counts, but I added a disclaimer to my second submission saying I was resubmitting."
        }
      ]
    },
    {
      "id": "checking-the-phrase",
      "title": "Checking the phrase",
      "blocks": [
        {
          "type": "text",
          "content": "To check the answer, keep only the marks in the unshaded cells of the four aligned corners. Read one character per row from left to right, starting at the top, then one per column from top to bottom, starting at the left."
        },
        {
          "type": "text",
          "content": "Each mark is read by its width across a row and its height down a column: long is a Morse dash and short is a dot. A horizontal bar gives a dash across and a dot down, a vertical bar the reverse, a solid square a dash both ways and a centred dot a dot both ways. The first row, for example, has two horizontal bars and a vertical bar, which give --. or G."
        },
        {
          "type": "text",
          "content": "The small printed hyphen, comma and full stop each sit in both a row and a column. In one direction they're taken literally as that line's character, and in the crossing direction they count as a dot. Reading the hyphen and comma literally across and the full stop literally down leaves the fewest unused marks of the eight possible assignments, and an empty row supplies the space. The rows then give GOOD-BYE, L and the columns EADERBOARD."
        },
        {
          "type": "text",
          "content": "One detail is inferred: the vertical bar in row 8, column 11 supplies the E across, while the full stop takes column 11's output. That is the same bar and full stop that left me unsure between the two endings."
        },
        {
          "type": "image",
          "src": "/images/writing/shadowboxing-5.webp",
          "width": "full",
          "caption": "All 22 characters checked against the grid, line by line",
          "technical": true
        }
      ]
    }
  ],
  "tags": [
    "Puzzles"
  ],
  "banner": "/images/writing/shadowboxing.webp",
  "bannerAlt": "Jane Street's photo of the December 2026 puzzle: five paper grids on a dark table with two handwritten orange notes"
};

export default entry;
