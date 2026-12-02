import type { Project } from "../types";

const project: Project = {
  "slug": "state-of-the-strait",
  "title": "State of the Strait",
  "summary": "Exploring free satellite imagery (Sentinel-1 & 2) from Microsoft's Planetary Computer to assess the feasibility of tracking ship movements & activity. ",
  "publishedAt": "2026-11-15",
  "period": "2026",
  "role": "Personal research project",
  "status": "In progress",
  "tags": [
    "Python",
    "Sentinel-1/2",
    "PortWatch"
  ],
  "outcome": "Calendar and historical-growth repairs reduced retrospective bunker-sales MAPE from 4.68% to 3.90%; a selected petroleum-count candidate reached 3.74%, but did not beat its control in the one additional month checked.",
  "sections": [
    {
      "id": "question",
      "title": "Inspiration",
      "blocks": [
        {
          "type": "text",
          "content": "I first came across satellite imagery as a data source through its use in estimating oil inventories. Analysts could use the shadows inside storage tanks with floating roofs to [work out roughly how much oil they held](https://www.nature.com/articles/s41599-023-02128-5)."
        },
        {
          "type": "text",
          "content": "That gave me the idea of testing whether free satellite imagery could give an independent view of ship activity through the Strait of Hormuz, where tracking through AIS depends on the signals the ships themselves transmit."
        }
      ],
      "navTitle": "What I'm trying to do"
    },
    {
      "id": "implementation",
      "title": "Detection windows",
      "blocks": [
        {
          "type": "text",
          "content": "I wrote Python scripts to query the Planetary Computer STAC catalogue, make previews and pull out candidate detections. The optical script also saves 80×80-pixel crops around up to six of the largest detections and enlarges them, so I could compare them side by side and check by eye what the detector had actually found."
        },
        {
          "type": "image",
          "src": "/images/projects/strait.webp",
          "caption": "Sentinel-2 RGB preview, 24 October 2026. Contains modified Copernicus Sentinel data (2026), accessed through Microsoft Planetary Computer."
        }
      ],
      "navTitle": "Image processing"
    },
    {
      "id": "findings",
      "title": "Clouded judgement",
      "blocks": [
        {
          "type": "text",
          "content": "Before looking for ships, the optical script uses Sentinel-2’s Scene Classification Layer (SCL) to exclude likely clouds and cloud shadows, and expands the excluded areas around their edges. The SCL isn't 100% accurate though, and several small clouds still made it through to the detector, which happily picked them up because they were bright against the water around them. I clearly needed better detection rules or a proper model."
        },
        {
          "type": "image",
          "src": "/images/projects/strait-detections-grid.png",
          "caption": "Six candidate detections on 29 September 2026, arranged in reading order. Cutouts 4 and 5 (bottom left and bottom centre) show ships; the others show clouds. Each is an 80×80-pixel crop enlarged for inspection, without adding detail. Contains modified Copernicus Sentinel data (2026), accessed through Microsoft Planetary Computer.",
          "technical": true
        },
        {
          "type": "text",
          "content": "Only the fourth and fifth cutouts are ships; the rest are clouds. Shape, wakes and the colour offset between optical bands all looked like possible ways to tell them apart, but I hadn't built a second-stage classifier to do that automatically, so counting bright objects was still too crude to use as a traffic series."
        }
      ],
      "navTitle": "Cloud false positives"
    },
    {
      "id": "why-singapore",
      "title": "A change of port",
      "blocks": [
        {
          "type": "text",
          "content": "Unfortunately, the Strait of Hormuz didn't have a lot of shipping traffic during this period, as you'd probably expect, which left me with very little to count. I considered using PortWatch to track ship positions and compare them with my sparse detections, but PortWatch kept rate-limiting my requests, and its reliance on AIS raised another issue. Missing transmissions and interference around Hormuz meant I couldn’t simply treat the reported traffic as a complete record."
        },
        {
          "type": "text",
          "content": "So I moved to Singapore’s anchorages, which gave me a narrower, simpler ship-detection problem and a fairer test of what free satellite data could do. The charted boundaries gave me defined areas where I could compare radar detections with manual counts, before testing whether those counts were any use for predicting bunker fuel sales."
        }
      ]
    },
    {
      "id": "singapore-study-area",
      "title": "Drawing the line",
      "blocks": [
        {
          "type": "text",
          "content": "The satellite view below puts the Singapore study in context. Ships are visible off the southern and eastern coast, around the port and its anchorages, which are the waters I focused on for counting. The detections came from radar imagery; this optical view is just there to show the geography."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-singapore-overview.png",
          "technical": true,
          "caption": "Singapore in Sentinel-2C true colour, 22 August 2026. Changi Airport is on the right, with ships visible offshore; cloud obscures parts of the west. Saved project preview at 20 metres per pixel. Contains modified Copernicus Sentinel data (2026), accessed through Microsoft Planetary Computer."
        },
        {
          "type": "text",
          "content": "I took the counting areas from MPA’s anchorage chartlet, converting its PDF drawing outlines into geographic coordinates and checking them against the map’s coordinate ticks, the satellite coastline and where anchored ships actually sat. I grouped them into bunkering, petroleum and general anchorages, left out the small-craft, quarantine and special-purpose zones, and added a separate waiting-area box east of the port limits. Six of the chartlet boundaries had to be reconstructed and I drew that eastern box by hand, so the dashed outlines mark approximate areas rather than precise official boundaries."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-singapore-anchorages.png",
          "technical": true,
          "caption": "Study boundaries over Sentinel-1 VV radar, 22 October 2026. Orange: bunkering; purple: petroleum; blue: general; green: the eastern waiting area outside port limits; grey: excluded zones. Dashed boundaries are approximate: six chartlet outlines were reconstructed, and the large green OPL_E box was drawn separately. The optical overview above covers a smaller extent and a different date. Contains modified Copernicus Sentinel data (2026), accessed through Microsoft Planetary Computer; anchorage outlines derived from MPA’s chartlet."
        }
      ]
    },
    {
      "id": "detection-pipeline",
      "title": "Identifying ships",
      "blocks": [
        {
          "type": "text",
          "content": "For Singapore I used Sentinel-1 radar, which gets around the cloud problem but still has to separate ships from the sea around them. A fixed brightness threshold had been unreliable across different water backgrounds, so I used a CFAR detector instead. It compares each bright candidate with a ring of nearby water, leaving a guard area around the candidate so the ship itself doesn't dominate the comparison, which gives the threshold a local reference in each part of the scene."
        },
        {
          "type": "diagram",
          "title": "From radar to a monthly forecast input",
          "steps": [
            {
              "label": "Radar passes",
              "detail": "Select images covering the Singapore anchorages."
            },
            {
              "label": "Local detection",
              "detail": "Use CFAR within the anchorage polygons."
            },
            {
              "label": "Coverage adjustment",
              "detail": "Aggregate to average ships per pass."
            },
            {
              "label": "Forecast comparison",
              "detail": "Compare bunker-sales predictions with a past-data baseline."
            }
          ],
          "caption": "This is the Singapore radar extension. The Hormuz optical workflow uses a separate detection and inspection path."
        },
        {
          "type": "text",
          "content": "Looking at the outputs turned up counting problems too. A large tanker could show up as separate bright bow and stern pieces, so the detector grows connected bright pixels and I merged detections within 150 metres of each other. Land is masked with a buffer around the coast, and smaller radar fragments are kept out of the main count. Each of those fixed a specific failure I'd seen, but none of them turns every remaining box into a verified ship."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-radar-detections.png",
          "technical": true,
          "caption": "The same Sentinel-1 radar scene before detection (left) and with detector boxes (right), AEBA anchorage, 26 October 2025. Yellow marks the anchorage boundary. Red boxes mark medium/large candidates used in the main count; blue boxes mark smaller detections. Thicker boxes are inside the boundary. These are detector outputs, not independently verified ship labels. Contains modified Copernicus Sentinel data (2025), accessed through Microsoft Planetary Computer."
        },
        {
          "type": "text",
          "content": "The saved hand check covers ten zone crops on seven dates, with 113 ships counted by the detector and 113 by eye, and no crop differing by more than one. That was encouraging as a first look, although matching totals can hide misses and false positives cancelling each other out, the crowded nearshore scenes were hard to judge, and the large eastern waiting area wasn't hand-counted. It was enough to inspect the measurement before using it, not to claim a general detection accuracy from such a small sample."
        }
      ],
      "navTitle": "Detection pipeline"
    },
    {
      "id": "singapore-test",
      "title": "Mapping it out",
      "blocks": [
        {
          "type": "text",
          "content": "The Singapore pipeline covers 830-plus radar passes, using the CFAR detector within the anchorage boundaries from MPA’s chartlet. Coverage varied from two to nine passes a month, so I used the average number of ships per pass (monthly sums would have rewarded months that happened to get more images)."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-ships-per-pass.png",
          "technical": true,
          "caption": "Ship counts for individual Sentinel-1 passes, grouped by anchorage type. Coloured dots identify orbit tracks; the black line is a three-month median. These are per-pass observations, not monthly totals or the final orbit-adjusted monthly forecast input. Averaging eligible passes prevents months with more images from automatically receiving a higher count. Contains modified Copernicus Sentinel data (2016–2026), accessed through Microsoft Planetary Computer."
        },
        {
          "type": "text",
          "content": "What I was trying to predict was monthly bunker fuel sold, with the estimate made after the month ended but before MPA’s assumed release date on the tenth of the following month. The original historical-sales model started from the previous month’s sales and used the same monthly change a year earlier, and the satellite version added the current month’s change in average orbit-adjusted ships per pass. I refitted both on earlier months only and compared them on the same 82 eligible months from January 2019 to September 2026, leaving gaps where the main satellite feature wasn't available."
        },
        {
          "type": "text",
          "content": "The combined model’s mean absolute percentage error came out at 4.70%, against 4.68% from historical sales alone, so adding the total ship count didn't help. A petroleum-anchorage subgroup looked better once I'd compared several groups, but since I'd gone looking for it, I treated it as a lead rather than the result. The sales labels are also revised official figures, and the archived image dates can't recreate every piece of first-release information a live forecaster would have had."
        }
      ],
      "navTitle": "Singapore study"
    },
    {
      "id": "satellite-only-test",
      "title": "Standalone prediction",
      "blocks": [
        {
          "type": "text",
          "content": "I also wanted to know whether the satellite counts could estimate monthly sales on their own. This model learns the relationship between ship counts and sales from earlier months, then uses the current month’s average orbit-adjusted ship count to estimate the sales level, with no previous-month or seasonal sales input to lean on."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-satellite-only-sales.png",
          "technical": true,
          "caption": "Satellite-only estimates versus actual MPA bunker sales on the same 82 evaluation months, January 2019–September 2026. Green shows actual sales; brown shows estimates. Bars below show percentage error, with negative values indicating underestimates. Gaps are excluded evaluation months. MAPE is 6.69%. These are saved expanding-window estimates using revised official sales, from an exploratory historical follow-up."
        },
        {
          "type": "text",
          "content": "It reached 6.69% MAPE on those same 82 months, while simply carrying the previous month’s sales forward gave 5.31%. Its estimates hovered around a typical sales level and missed both the monthly spikes and the higher demand of the later years. Historical sales were its training labels, but previous sales weren't an input when it made an estimate, so it really did have to make do with the satellite count."
        },
        {
          "type": "text",
          "content": "That made me look more closely at what each side was actually measuring. The satellite feature is average occupancy at a few moments in the month, while bunker sales are fuel delivered across the whole month. The number of visits, how long ships stay, how much fuel each one buys and activity outside the anchorages I counted could all change without a matching change in visible ships, although I'd need data on each of those before blaming the errors on them."
        }
      ]
    },
    {
      "id": "exploratory-count-checks",
      "title": "Moving together",
      "blocks": [
        {
          "type": "text",
          "content": "There were stretches where counts and sales looked promising together, so I compared monthly percentage changes and checked whether the relationship depended on the time window or on a delay between the two. The same-month correlation of changes was −0.09 across the 82 evaluation months, and both moved in the same direction in only 45.1% of them. Dividing sales by the number of days in each month cut the variance of sales changes by about 42.5%, but the correlation with count changes only reached +0.03, so the calendar explained part of the sales swings without uncovering much of a link to the counts."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-monthly-changes.png",
          "technical": true,
          "caption": "Monthly percentage changes in the primary total ship-count feature and bunker sales, followed by the same observations as a scatter plot. Pearson correlation −0.09; Spearman correlation −0.14; same direction in 37 of 82 months. Counts use the orbit adjustment available at each historical prediction date. Missing evaluation months remain gaps."
        },
        {
          "type": "text",
          "content": "The relationship did shift over time. The trailing 12-month correlation reached +0.53 in February 2021, then fell to −0.69 by October 2022, and the 24-month version changed sign as well. There were periods where the two moved together, just nothing stable enough to call a consistent positive link."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-rolling-correlations.png",
          "technical": true,
          "caption": "Correlations of monthly percentage changes over trailing 12- and 24-calendar-month windows, requiring at least 9 and 18 paired observations respectively. Both fixed windows are shown. Overlapping windows are not independent tests, and gaps are not interpolated."
        },
        {
          "type": "text",
          "content": "I also lined up ship-count changes against sales changes up to three months earlier and later. With ships leading sales by one month, the correlation was weakly positive at +0.15, and leads of two and three months were close to zero. Holding the same 52 observations at every offset left the one-month lead at a small +0.13. I'd been over this data plenty by then, so I took these as exploratory rather than a reason to expect a revised model to forecast better."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-lead-lag.png",
          "technical": true,
          "caption": "All seven tested offsets, from −3 to +3 calendar months. Positive offsets mean ships lead sales; negative offsets mean sales lead ships. Brown bars use the available paired observations at each offset, with sample sizes labelled. Green bars use the same 52 observations across all offsets. The largest positive correlation pairs sales with ship-count changes one month later, which does not support a ship-leading-sales interpretation. No causal or statistical-significance claim is made."
        }
      ]
    },
    {
      "id": "high-error-months",
      "title": "Taking a step back",
      "blocks": [
        {
          "type": "text",
          "content": "In February 2022, fuel sales fell 13% while my ship count went up. Part of that is just the calendar: January had 31 days and February had 28, so even with identical daily sales, February’s total would be about 9.7% lower. After accounting for the days, daily sales fell only 3.6%. [Argus also reported](https://www.argusmedia.com/en/news-and-insights/latest-market-news/2311359-singapore-bunker-sales-in-february-fall) that other Asian ports were offering more competitive prices, so there were reasons for fuel purchases to change even with the ships still sitting in Singapore."
        },
        {
          "type": "text",
          "content": "December 2023 showed a different limitation. Sales rose about 18% while the count fell, and the [EIA linked the higher demand around this period](https://www.eia.gov/TodayinEnergy/detail.php?id=62224) to longer voyages avoiding the Red Sea. That's a plausible reason for the two to drift apart, since ships could buy more fuel per visit without more of them turning up in an image. I hadn't measured purchases per ship, so I couldn't test that directly, and counting the ships more accurately wouldn't necessarily have filled that gap."
        },
        {
          "type": "text",
          "content": "The largest miss came in December 2025, when the satellite-only estimate was 24% too low. Sales rose sharply while the count barely moved, and I still don't know what drove it. One possibility is precautionary fuel buying amid renewed threats of conflict with Iran, although the [29 December warning](https://theprint.in/world/trump-meets-netanyahu-on-gaza-ceasefire-floats-support-for-another-iran-strike/2814694/) came late in the month and I haven't established any link to purchases. It shows where the count failed to capture demand, but explaining the spike would take information about the vessels, their fuel purchases and the market that month."
        }
      ]
    },
    {
      "id": "model-repairs",
      "title": "A fairer comparison",
      "blocks": [
        {
          "type": "text",
          "content": "Next I tried a fixed set of repairs aimed at the problems those checks had turned up. I converted sales to tonnes per day and rebuilt the monthly figure from the known length of the target month, and gave the history models the previous month’s sales growth alongside the seasonal change. I compared an expanding history with a trailing five-year window, then tried current counts, counts from a month earlier, a three-month count average, petroleum-anchorage counts and a radar size proxy. That last one gives larger retained radar footprints more weight, but it's measuring bright radar response rather than actual hull area or fuel capacity."
        },
        {
          "type": "text",
          "content": "The biggest improvement came from the forecasting setup rather than the images. MAPE fell from the original history model’s 4.68% to 4.14% with daily-sales seasonal modelling, and to 3.90% once previous-month growth was included. Shortening the history on its own didn't help the daily seasonal model, and the five-year version with previous growth reached 3.94%, just behind the expanding version. That mattered, because otherwise it would have been easy to credit the satellite data for gains that really came from a better baseline."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-model-repairs.png",
          "technical": true,
          "caption": "Selected comparisons from the fixed repair grid and declared history/calendar ablations. All use the same 82 evaluation months; lower MAPE is better. All 22 candidate/control rows and month-level predictions are retained in the research outputs. The historical data had already been inspected, so these are exploratory comparisons rather than a new holdout."
        },
        {
          "type": "text",
          "content": "For each satellite addition I also fitted a history-only control on exactly the same earlier months, since missing satellite observations can change the training sample as well as the inputs. Total counts gave 3.94% MAPE against their control’s 3.91%, so they still didn't help. Petroleum counts reached 3.74% against a 3.93% control, about 0.19 percentage points better, while smoothing and size weighting made much smaller differences. The lagged-count candidate needed four history-only fallbacks where its input was missing, and every evaluation month stayed in the comparison."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/strait-satellite-additions.png",
          "technical": true,
          "caption": "Change in MAPE from each satellite addition relative to its same-row, same-window history control. Negative is better. The petroleum group was already examined in earlier development, and the best addition was selected on inspected data; this is not proof of a reliable new forecasting edge."
        },
        {
          "type": "text",
          "content": "A recalibrated standalone count model, with a calendar adjustment and a recent three-year training window, did better than my first standalone attempt, but its 5.11% error barely beat the matched recent-mean control’s 5.16% and was still worse than the revised history models. The petroleum result is the more interesting lead, although I'd already looked at that group and used these same error comparisons to pick it, so the gain still needs evidence from months I haven't seen yet."
        }
      ]
    },
    {
      "id": "one-more-month",
      "title": "Further comparison",
      "blocks": [
        {
          "type": "text",
          "content": "Before retrieving October 2026’s official sales figure, I froze predictions from the revised models using the September sales history and October satellite inputs. The figure came in at 5.315 million tonnes. The revised expanding-history model had estimated 4.850 million, an 8.75% underestimate, against 10.50% for the original history model and 21.45% for the original satellite-only model."
        },
        {
          "type": "text",
          "content": "The petroleum candidate estimated 4.831 million tonnes, missing by 9.10%, while its matched history control missed by 8.79%. One extra month is far too little to validate anything, but it was a useful check on the temptation to stop at the best development score: the better baseline held up that month, and the satellite addition I'd picked didn't."
        }
      ]
    },
    {
      "id": "better-observations",
      "title": "Better data",
      "blocks": [
        {
          "type": "text",
          "content": "From here there are two directions I'd take, because the weak relationship could come both from what the images miss and from what a ship count leaves out about fuel demand. More frequent observations could help estimate arrivals, departures, turnover and time at anchor, and higher-resolution imagery could improve detection and give some idea of vessel size. Linking those observations to AIS records or vessel registries could also separate ship types and capacities, so the feature would describe what was actually happening rather than just how many bright objects there were."
        },
        {
          "type": "text",
          "content": "All of that would still need checking against independently identified ships, and even knowing a vessel’s capacity wouldn't tell me how much fuel it bought on that visit. Fuel deliveries would usually need transaction or operational records, and a useful turnover estimate would need images frequent enough to catch ships arriving and leaving in between. These are improvements I'd propose rather than ones I've tested, and my small hand checks don't show that detection errors caused the forecasting misses."
        }
      ]
    },
    {
      "id": "bunkering-decisions",
      "title": "Understanding the trade",
      "blocks": [
        {
          "type": "text",
          "content": "The other direction is understanding the bunkering trade well enough to know which observations should matter. A ship can sit at anchor for reasons that have nothing to do with refuelling, and a fuel purchase depends on more than just being there: the voyage ahead, fuel left onboard, how much it can take, what other services are being arranged and the commercial choices around the stop could all play a part. I'd want to understand who actually makes that decision, whether that's onboard or the owner, charterer or a purchasing team, and what information they go on."
        },
        {
          "type": "text",
          "content": "Pricing would be part of that, including whether Singapore is attractive compared with other refuelling ports, whether contracts tie down where fuel is bought, and how availability or delivery times change the quantity ordered. I haven't measured any of those, so for now they're questions for domain research rather than explanations I can pin on each error. Better imagery would describe the activity, and understanding the purchase decision would tell me which parts of that activity are worth using to predict fuel sales."
        }
      ]
    },
    {
      "id": "limits",
      "title": "Final thoughts",
      "blocks": [
        {
          "type": "text",
          "content": "What I have so far is a better-specified prediction problem, a stronger historical baseline and a narrower satellite hypothesis. The count still covers only a few snapshots a month and only selected anchorages, the radar size proxy isn't measured vessel capacity, and the historical tests use revised official sales, so I can't claim a general satellite advantage or explain every demand spike."
        },
        {
          "type": "text",
          "content": "The next step is to freeze the revised expanding-history model, the five-year matched history control and its petroleum-count addition, then collect a run of new months without touching the features after each result. For each month I'd record the first official figure retrieved and the image cutoff, keep the misses visible and compare the paired errors across the whole run. More hand-labelled detections and data on vessel size, turnover and actual fuel purchases would each tackle a different part of the measurement problem, but adding them would be a separate experiment, declared up front."
        }
      ],
      "navTitle": "Limitations"
    }
  ],
  "cover": "/images/projects/banners/state-of-the-strait.webp",
  "coverAlt": "Singapore’s southern anchorages split diagonally: Sentinel-2 optical imagery with haze and cloud on the left, Sentinel-1 radar on the right where anchored ships show as bright points. Contains modified Copernicus Sentinel data (2026)."
};

export default project;
