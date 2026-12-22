import type { Project } from "../types";

const project: Project = {
  "slug": "protocol-emulator-asic",
  "title": "Protocol Emulator ASIC",
  "summary": "A reprogrammable chip for Jane Street's protocol emulator ASIC competition, designed to bit-bang UART, SPI and I2C on a Tiny Tapeout shuttle.",
  "publishedAt": "2026-12-15",
  "period": "2026",
  "role": "Competition entry",
  "status": "In progress",
  "tags": [
    "ASIC design",
    "Tiny Tapeout",
    "IHP 130nm"
  ],
  "cover": "/images/projects/banners/protocol-emulator-asic.webp",
  "coverAlt": "An illustrative chip plan on deep green: a rectangle divided into eight by four tiles, with eight pins on its left, eight on its right, eight along the bottom and two on top, and square-wave signals in clay running from the pins out to the edges.",
  "outcome": "In the research and learning phase: no RTL or repository yet. Submissions close 18 January 2027 (AoE).",
  "aiGenerated": true,
  "sections": [
    {
      "id": "goal",
      "title": "The goal",
      "navTitle": "Goal",
      "blocks": [
        {
          "type": "text",
          "content": "I'm working on an entry for [Jane Street's protocol emulator ASIC competition](https://blog.janestreet.com/protocol-emulator-asic-competition/): a reprogrammable chip, fabricated through Tiny Tapeout on IHP's 130nm process in an 8×4 tile area, that bit-bangs UART, SPI and I2C, with low-speed USB and 10 Mbit Ethernet as stretch goals. The deadline is 18 January 2027, Anywhere on Earth."
        },
        {
          "type": "text",
          "content": "Bit-banging means driving and reading the pins directly in software (or here, in whatever the chip runs) instead of having a dedicated hardware block for each protocol, so the same silicon can in principle speak UART today and something else tomorrow. That's kind of the whole point of the brief, since the chip has to stay reprogrammable after it's been made."
        }
      ]
    },
    {
      "id": "brief",
      "title": "One square millimetre, many protocols",
      "navTitle": "The brief",
      "blocks": [
        {
          "type": "text",
          "content": "The rules on [Jane Street's competition page](https://blog.janestreet.com/protocol-emulator-asic-competition/) set the shape of the problem fairly tightly. A design gets at most 8×4 tiles on the Tiny Tapeout IHP shuttle, which works out to roughly 1.0 mm² nominal, and has to start from the Tiny Tapeout IHP Verilog template. Alongside the chip itself, an entry needs software to make it usable, such as an assembler or toolchain and example programs, and the submission is a public repository with the RTL, tests and a passing GDS precheck from the Tiny Tapeout flow."
        },
        {
          "type": "text",
          "content": "Judging has no fixed weighting, but the main criterion is flexibility, meaning whether the chip can be reprogrammed to support protocols it wasn't designed for. The protocols demonstrated, unusual architectural features, the design and verification approach and the write-up all count as well, and the page says a design with fewer protocols but a strong architecture and verification story can still be competitive. Jane Street plans to pay for around four of the most novel designs to be fabricated on the March 2027 shuttle, with the winners getting their chip on a Tiny Tapeout demo board."
        },
        {
          "type": "text",
          "content": "So the real question is less how to implement UART, SPI and I2C (each of those on its own is a well-worn piece of hardware) and more what a small, general machine looks like that can handle all three, plus whatever someone throws at it later, inside one square millimetre."
        }
      ]
    },
    {
      "id": "research",
      "title": "Research so far",
      "navTitle": "Research",
      "blocks": [
        {
          "type": "text",
          "content": "The first piece of work was a beginner primer covering chip basics, the target protocols and existing programmable-I/O designs: the RP2040's PIO, TI's PRU, XMOS, the Propeller, PSoC UDBs and tiny CPUs. These all solve some version of the same problem, from small state machines that sit right next to the pins (PIO) to full little processors dedicated to real-time I/O (PRU), so they made a useful map of what has already been tried."
        },
        {
          "type": "text",
          "content": "I also studied tiny-gpu for patterns worth borrowing: a compact 16-bit ISA, cocotb and iverilog tests with a cycle trace, and documentation written like a tutorial. No code is reused, since it has no licence. Most of what's worth borrowing is about testing and documentation rather than the GPU itself, which lines up with how much weight the competition puts on verification and the write-up."
        }
      ]
    },
    {
      "id": "architecture",
      "title": "Leading architecture",
      "navTitle": "Architecture",
      "blocks": [
        {
          "type": "text",
          "content": "Not final: a \"PRU plus timed pins\" design, in the lineage of Motorola's TPU and eTPU. Ideas on the table are a user ISA loaded from SRAM, a shift and CRC unit per channel, XMOS-style timed waits, provable timing, a pin crossbar with open-drain outputs for I2C, and an SPI host link from the demo board's RP2350."
        },
        {
          "type": "text",
          "content": "Taken together, those ideas point at a small programmable core deciding what happens, with the timing-critical work of shifting bits out at the right moment pushed down into the pins and per-channel units, so a program can say when an edge should happen instead of counting instructions to get there. The open-drain outputs are for I2C, whose lines are pulled up and only ever driven low."
        },
        {
          "type": "text",
          "content": "Constraints noted so far: about 10 ns for an I/O round trip, about 66 MHz at most on an output, and a 60 MHz clock is fine."
        }
      ]
    },
    {
      "id": "next",
      "title": "Open decisions and plan",
      "navTitle": "Plan",
      "blocks": [
        {
          "type": "text",
          "content": "There's no RTL or repository yet, so everything above is still research and design notes. Still open: plain Verilog or Hardcaml, the final architecture, and setting up the repository. The rules let me develop privately and make the repository public at submission, though building in public is explicitly fine too."
        },
        {
          "type": "text",
          "content": "The plan is a six-week learn-and-build schedule ending at the deadline. Whether the chip ends up among the designs that actually get fabricated is a February problem."
        }
      ]
    }
  ]
};

export default project;
