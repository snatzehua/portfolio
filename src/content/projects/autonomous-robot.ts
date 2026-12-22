import type { Project } from "../types";

const project: Project = {
  "slug": "autonomous-robot",
  "title": "Autonomous Robot Navigation",
  "summary": "A maze-solving mBot we programmed to follow walls and use colour tiles to decide where to turn.",
  "publishedAt": "2026-11-15",
  "period": "2023",
  "role": "CG1111A · Team of three",
  "status": "Completed",
  "tags": [
    "C++",
    "Arduino",
    "mBot",
    "Sensors"
  ],
  "outcome": "Our robot won best-performing robot at the CG1111A Maze Finale. I worked on the overall logic and colour sensing.",
  "aiGenerated": true,
  "sections": [
    {
      "id": "task",
      "title": "Left wall, black line, colour tile",
      "navTitle": "Maze task",
      "blocks": [
        {
          "type": "text",
          "content": "CG1111A’s final project was a maze for an mBot, Makeblock’s small educational robot. There were black lines across the floor of the maze, each with a coloured tile beneath it, and the robot had to stop at the line, read the tile and do what it said. In our final code, red means turn left, green turn right, orange a U-turn, purple two lefts and blue two rights (with a step forward into the next square in between), while white marks the end of the maze. In between tiles, it just had to keep itself off the walls."
        },
        {
          "type": "text",
          "content": "There were three of us in the team, in the first semester of AY23/24. I handled logistics and design, the overall structure of the code, and the colour sensor’s code and calibration, while the movement and wall-following were shared across the team."
        },
        {
          "type": "image",
          "src": "/images/robot.png",
          "alt": "The team’s blue mBot on a white maze floor, with a wired add-on circuit board at the front, the ultrasonic sensor mounted on its side and a folded black paper bird on top.",
          "caption": "The team’s mBot with its added sensing hardware."
        }
      ]
    },
    {
      "id": "control",
      "title": "Hugging the left wall",
      "navTitle": "Wall following",
      "blocks": [
        {
          "type": "text",
          "content": "Most of the steering comes from an ultrasonic sensor on the side of the robot, which we tried to keep 9.5 cm from the left wall. Each pass through the loop turns the echo time into a distance, and a proportional–derivative controller (gains of 30 and 80) adds a correction to both motor commands. The two motors face opposite ways, so adding the same number to both slows one side and speeds up the other, which means drifting away from the wall steers the robot back towards it, and the derivative term keeps it from swinging too far past on the way back."
        },
        {
          "type": "text",
          "content": "The ultrasonic reading is only trusted between 1 and 18 cm, so when there’s no wall in range, an infrared sensor takes over with simpler corrections. Its emitter shares the two control pins with the colour sensor’s LEDs, so the code takes one reading with the emitter off, switches it on and takes the difference, which subtracts out the ambient infrared before comparing the result with two thresholds. A reflection that’s too strong or too weak triggers a short nudge the other way, roughly 80 ms with one wheel at 80% speed, and anything in between just drives straight. (The nudge functions still carry “NOT IN USE” comments from an earlier version, which they very much are.)"
        },
        {
          "type": "text",
          "content": "The two halves don’t share much memory either. The derivative term compares each error with the previous one, but that previous error is only updated while the ultrasonic reading is in range, so after a stretch on the infrared fallback the first correction back on the wall is measured against wherever the robot last was, however long ago that was. In a maze of short corridors the wall usually comes back into range quickly, so it’s more of a quirk than a fault, although I can’t say from the code alone how much it showed up on the floor."
        }
      ]
    },
    {
      "id": "colour",
      "title": "Six colours, one LDR",
      "navTitle": "Colour sensing",
      "blocks": [
        {
          "type": "text",
          "content": "The colour sensor is a light-dependent resistor (LDR) that sits over the tile while red, green and blue LEDs shine onto it in turn, which gives three numbers for each tile. For each colour, the code waits 150 ms for the LDR to settle and then averages five readings taken 10 ms apart, so reading a tile takes a bit over half a second, which is fine when the robot has already stopped."
        },
        {
          "type": "text",
          "content": "Our calibration sheet has six test runs across seven tiles, black included. Black read 0 on all three channels every time, which is fine since the line sensor deals with black anyway, and it isn’t one of the classifier’s colours. The red channel was the odd one out. It never got above 17 for any tile, white included, while green went up to 295 and blue to 199, so most of the separation came from green and blue. The awkward exception was orange and green, which overlap on both of those, and the clearest gap between them was red sitting at 10–17 for orange against 1–3 for green, which isn’t a lot of margin to work with."
        },
        {
          "type": "text",
          "content": "The runs drifted too. White’s blue reading ranged from 163 to 199 across the six, and the fifth run came in lowest on blue for every single tile, so the same tile could move by a few dozen units between runs. The reference table in the final code doesn’t match any of the six exactly either, and on blue it sits below every run for every tile (white is 20, 263, 141, for example), so the references came from a calibration that isn’t in the sheet. The sketch does still have a calibration routine, commented “for testing purposes” and never called, which reads the six classifier tiles in turn, three seconds apart, and rewrites the reference table with the averages (bumping zeros to 1, as the classifier does), so a table like ours could have come from a run of it on the day. Which run, though, isn’t recorded anywhere I have."
        }
      ]
    },
    {
      "id": "matching",
      "title": "Closest colour wins",
      "blocks": [
        {
          "type": "text",
          "content": "To classify a tile, the code compares its three averaged readings with each of the six references and picks the one with the smallest error. Each channel’s difference is squared, so large differences count for a lot more than small ones, then divided by the reference’s blue reading and averaged over the three channels. Any reading of 0 is bumped up to 1 first."
        },
        {
          "type": "latex",
          "content": "E_k = \\frac{1}{3}\\sum_{c \\in \\{R,G,B\\}} \\frac{\\left(x_c - r_{k,c}\\right)^2}{r_{k,B}}, \\qquad \\hat{k} = \\arg\\min_k E_k",
          "caption": "The error in the final code, where x is the averaged reading and r_k is the reference for colour k. Every channel is divided by the reference’s blue value rather than its own, which leaves the small red numbers with relatively little weight."
        },
        {
          "type": "text",
          "content": "After switching to this error, colour detection was nearly 100% correct in our calibrated setup. That figure belongs to the lighting, tiles and calibration we tested with, which, given how much the readings moved between runs, isn’t a small qualification."
        }
      ]
    },
    {
      "id": "sensor-loop",
      "title": "Stop, look, turn",
      "navTitle": "Sensor handoff",
      "blocks": [
        {
          "type": "text",
          "content": "The main loop ties all of this together. A button press starts the robot after a one-second pause, and from then on each pass steers off the walls and then checks the line sensor underneath. If either of its two sensors sees black, the robot stops, reads the tile and carries out the instruction before driving off again."
        },
        {
          "type": "diagram",
          "title": "The control handoff at a tile",
          "steps": [
            {
              "label": "Follow the wall",
              "detail": "Ultrasonic PD steering, with infrared fallback."
            },
            {
              "label": "Detect a black line",
              "detail": "Pause ordinary wall following."
            },
            {
              "label": "Read the colour",
              "detail": "Cycle RGB illumination and average LDR measurements."
            },
            {
              "label": "Execute movement",
              "detail": "Choose the tile instruction; white ends the run."
            }
          ],
          "caption": "After a turn, ordinary wall following resumes. Movement and sensor integration were shared team work."
        },
        {
          "type": "text",
          "content": "None of the turns use any feedback. They’re timed from a 325 ms base, so a single turn spins in place at 90% speed for about 340 ms, a U-turn runs at full speed for about 570 ms, and the double turns do one turn, drive forward for 600 ms into the next square and turn again. The second turn in each double runs a little longer than the first (1.15 of the base time against 1.05, with a leftover comment recording the old value), and only the double left has an extra 360 ms pause after its first turn, which looks like each manoeuvre was adjusted separately on the robot. It also means the turns only come out right as long as the battery and the floor behave the way they did during tuning."
        },
        {
          "type": "text",
          "content": "White ends the run. The robot plays a short tune and then, since the celebration sits inside an endless loop, keeps playing it until someone switches it off. The function is commented “self-explanatory”, which is fair."
        }
      ]
    },
    {
      "id": "result",
      "title": "Maze Finale",
      "navTitle": "Finale result",
      "blocks": [
        {
          "type": "text",
          "content": "Our robot won best-performing robot at the CG1111A Maze Finale. Getting a consistent run took the physical setup as much as the code, and shielding the light sensor, positioning the wall sensor and making the turns repeatable all mattered, which the drift in the calibration sheet and the hand-tuned turn timings give some idea of."
        },
        {
          "type": "text",
          "content": "What’s described here is the final code as a teammate shared it on 20 November 2023, and the project ended with the module."
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/autonomous-robot.webp",
  "coverAlt": "The team’s mBot maze robot photographed beside its colour-calibration table: six test runs of red, green and blue light-sensor readings for white, black, red, green, orange, purple and blue tiles, each channel’s columns tinted in its colour and every reading inked darker the higher it is."
};

export default project;
