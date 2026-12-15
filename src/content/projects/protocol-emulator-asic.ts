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
  "sections": [
    {
      "id": "goal",
      "title": "The goal",
      "navTitle": "Goal",
      "blocks": [
        {
          "type": "text",
          "content": "A reprogrammable chip for [Jane Street's protocol emulator ASIC competition](https://blog.janestreet.com/protocol-emulator-asic-competition/), fabricated through Tiny Tapeout on IHP's 130nm process in an 8×4 tile area, that bit-bangs UART, SPI and I2C, with low-speed USB and 10 Mbit Ethernet as stretch goals. The deadline is 18 January 2027, Anywhere on Earth."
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
          "content": "A beginner primer covering chip basics, the target protocols and existing programmable-I/O designs: the RP2040's PIO, TI's PRU, XMOS, the Propeller, PSoC UDBs and tiny CPUs."
        },
        {
          "type": "text",
          "content": "I also studied tiny-gpu for patterns worth borrowing: a compact 16-bit ISA, cocotb and iverilog tests with a cycle trace, and documentation written like a tutorial. No code is reused, since it has no licence."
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
          "content": "Still open: plain Verilog or Hardcaml, the final architecture, and setting up the repository. The plan is a six-week learn-and-build schedule ending at the deadline."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain why a PRU-style design with timed pins leads the alternatives."
        }
      ]
    }
  ]
};

export default project;
