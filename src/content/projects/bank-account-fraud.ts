import type { Project } from "../types";

const project: Project = {
  "slug": "bank-account-fraud",
  "title": "Bank Account Fraud: Training Data & Review Policy",
  "summary": "A group study of how training data and review decisions affect fraud detection across later months.",
  "publishedAt": "2026-10-30",
  "period": "2026",
  "role": "Course group project",
  "status": "In progress",
  "tags": [
    "LightGBM",
    "CatBoost",
    "Temporal validation"
  ],
  "outcome": "The first matched comparisons did not show a reliable general benefit from using more recent training data.",
  "aiGenerated": true,
  "sections": [
    {
      "id": "problem",
      "title": "Old data, new fraud",
      "blocks": [
        {
          "type": "text",
          "content": "This was our group project for BT4012 Fraud Analytics at NUS, and the setting is a bank deciding which new account applications to send for review. Fraud makes up about 1% of applications, so the job is to catch as much of it as we can without holding up a pile of legitimate customers along the way, and the people doing the reviewing only have so much time in a day."
        },
        {
          "type": "text",
          "content": "Our proposal centred on one question. Fraud patterns can shift from month to month, so a model trained only on the most recent applications might keep up with them better than one trained on everything we had. Then again, fraud is rare enough that throwing away older months also throws away a good chunk of the fraud cases a model could learn from. We planned to compare a rolling window of recent months with an expanding history, alongside class weighting, threshold choices and a logistic regression baseline against tree models."
        },
        {
          "type": "text",
          "content": "The lecturer's feedback pointed out the catch. A recent window is also a smaller window, so if it did better or worse we wouldn't know whether recency or sample size was responsible. The suggestion was to pick a few sample sizes and compare the most recent K applications with K applications drawn from the wider history, and that comparison became the backbone of the first study."
        }
      ]
    },
    {
      "id": "data",
      "title": "Eight months of applications",
      "blocks": [
        {
          "type": "text",
          "content": "We used the Base variant of the [Bank Account Fraud dataset suite](https://github.com/feedzai/bank-account-fraud) published by Feedzai with the NeurIPS 2022 paper. It's synthetic, generated from an anonymised real account-opening dataset, and has 1,000,000 applications across months 0 to 7, each one a single application labelled as fraud or not. That makes it a benchmark rather than a record of any particular bank, and it says nothing about money lost or fraud prevented."
        },
        {
          "type": "text",
          "content": "Months 0 to 6 (903,157 applications) were for development, and month 7 (96,843 applications, 1,428 of them fraud) was held back for the final check. Fraud prevalence moved around between 0.87% and 1.34% across the development months and reached 1.47% in month 7. Some of the inputs drifted far more than that, with the four-week application-velocity feature changing almost completely between months 0 and 6 (a KS distance of 0.903), although a shift in what applications look like isn't proof that fraud itself works differently."
        },
        {
          "type": "image",
          "src": "/images/projects/baf-development.webp",
          "alt": "Two charts of development months 0 to 6. Left, bars of monthly application volume between roughly 108,000 and 151,000, peaking in month 3. Right, fraud prevalence falling from about 1.13% in month 0 to 0.87% in month 2, then rising to 1.34% in month 6.",
          "caption": "Development months 0–6: application volume and fraud prevalence. The held-out month is excluded from this exploratory figure.",
          "technical": true,
          "dimensions": {
            "width": 1800,
            "height": 655
          }
        },
        {
          "type": "text",
          "content": "There were no literal blank cells, which was a little misleading, since six fields record missing values as negative numbers instead. The intended transfer amount is missing for about 73% of applications and the previous-address duration for about 72%, so those codes had to be decoded before anything else. After dropping a device-fraud count that is always zero and keeping the month for splitting only, we had 29 predictors. The imbalance also rules out accuracy as a way of choosing models, because calling every month-7 application legitimate scores 98.53% accuracy while catching no fraud at all."
        }
      ]
    },
    {
      "id": "method",
      "title": "Same size, same fraud count",
      "blocks": [
        {
          "type": "text",
          "content": "Every model was trained on earlier months and scored on a later one. Three development folds trained on months 0–3, 0–4 and 0–5 and predicted months 4, 5 and 6, and only after the chosen settings were frozen (with a hash of the selection recorded) did we score month 7. Each fold assumed the previous months' labels were already known, which the dataset can't confirm, since it has no reporting delays or exact timestamps."
        },
        {
          "type": "text",
          "content": "For the recency comparison we tried K of 100,000, 250,000 and 500,000 applications with logistic regression and LightGBM. The recent sample took whole months from newest to oldest. The historical sample drew from all eligible months with exactly the same size and the same number of fraud and non-fraud cases, repeated with three random seeds, and it could include recent rows as well, so it is a fair-share-of-history control rather than an old-only one. K was chosen separately for each model from development results, which gave 250,000 for logistic regression and 500,000 for LightGBM. Training on all history stayed alongside as a practical reference, even though its different size means it can't isolate recency."
        },
        {
          "type": "text",
          "content": "Logistic regression, random forest and LightGBM each had a fixed preset with their own preprocessing, and none of them was tuned, so the comparison is between those presets rather than between the best each family could do. Class weighting was tested separately on the full-history models so it wouldn't get tangled up with the recency experiment."
        }
      ]
    },
    {
      "id": "experiment-flow",
      "title": "Ranking versus deciding",
      "blocks": [
        {
          "type": "diagram",
          "title": "Separating the model from the review policy",
          "steps": [
            {
              "label": "Match training samples",
              "detail": "Control sample size and class counts across histories."
            },
            {
              "label": "Fit on earlier months",
              "detail": "Train each candidate under its study protocol."
            },
            {
              "label": "Apply a review policy",
              "detail": "Turn scores into ranked cases or threshold decisions."
            },
            {
              "label": "Score later months",
              "detail": "Compare detection under the same operating rule."
            }
          ],
          "caption": "Month 7 is already consumed. Further inspection of its outcomes is exploratory."
        },
        {
          "type": "text",
          "content": "The main yardstick was a review queue of 1% of applications. In month 7 that means exactly 969 reviews, with ties broken the same way for every model, so the question becomes how many of the 1,428 frauds end up in those 969 slots. That measures how well a model ranks applications. A threshold-based score like F1 also depends on where the threshold sits, and a model trained with class weights can produce scores on a completely different scale, so we kept the ranking and the decision about whom to review apart and learned any thresholds from development months only."
        },
        {
          "type": "text",
          "content": "Per-study configurations, frozen selections, saved predictions and written findings were kept for each comparison, which made it possible to go back and see where an apparent gain actually came from."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "Recency, mostly a wash",
      "blocks": [
        {
          "type": "text",
          "content": "Recent data didn't reliably beat a matched historical sample. During development the difference flipped sign depending on K, from LightGBM's recent sample trailing by 0.42 percentage points of recall at 100,000 to leading by 0.37 at 250,000. On month 7, at the chosen K, recent training was ahead by 0.09 points for logistic regression and 0.14 for LightGBM, with conditional 95% intervals of −0.61 to +0.89 and −0.81 to +0.89. Both comfortably include zero, which leaves room for a modest effect either way but not for the idea that newer is simply better. Recent-only LightGBM also trailed full history by 0.63 points (interval −1.58 to +0.29). Those intervals resample month-7 applications under fixed models, so they leave out retraining and month-to-month variation."
        },
        {
          "type": "image",
          "src": "/images/projects/bank-account-fraud/final-recency.webp",
          "alt": "Two bar charts of month-7 recall at a 1% review queue. Logistic regression at K of 250,000: all history 19.4%, recent K 19.5%, matched K 19.4%. LightGBM at K of 500,000: all history 22.3%, recent K 21.7%, matched K 21.6%, with a small whisker for the matched sample's seed range.",
          "caption": "Month 7, recall within the 1% review queue for unweighted models trained on all history, the most recent K applications, or K applications matched in size and class counts from the wider history (mean of three seeds; whiskers show the seed range). The bars within each model sit within about a percentage point of each other.",
          "technical": true,
          "dimensions": {
            "width": 1870,
            "height": 765
          }
        },
        {
          "type": "text",
          "content": "The model presets told a clearer story. Within the same 969 reviews, unweighted full-history LightGBM caught 319 frauds (22.34% recall, 32.92% precision), random forest 301 and logistic regression 277. The candidate we'd actually selected on development data was the balanced-weight LightGBM, which caught 309, and we kept it as the selection rather than swapping in whichever version looked better once month 7 was out."
        },
        {
          "type": "text",
          "content": "Balanced weighting lowered recall at 1% review for all three presets. It did look like an improvement at the default 0.5 threshold, where LightGBM's F1 went from 0.0737 to 0.1157, but that was mostly the weighted scores sitting on a different scale. With thresholds chosen from development data the unweighted version came out slightly ahead, at 0.2885 against 0.2802, so a default-threshold comparison would have credited weighting with an improvement it didn't really make."
        }
      ]
    },
    {
      "id": "improvements",
      "title": "Features help the linear model",
      "blocks": [
        {
          "type": "text",
          "content": "With month 7 already used, we moved on to whether anything could do better than the plain presets, knowing that any further month-7 result would be exploratory. The next search covered 17 presets and three blends, including native categorical handling, larger trees, positive weights, two-month recency weighting, 20:1 undersampling, CatBoost and 36 engineered features computed from each application on its own (logs of skewed inputs, velocity ratios, missingness flags, tenure contrasts and a few category crosses)."
        },
        {
          "type": "text",
          "content": "The engineered features helped logistic regression in all three development months, taking mean average precision from 0.1542 to 0.1674. That change also included stronger regularisation, so we ran a development-only check with the original features at the same regularisation, which scored 0.1544, and most of the gain belonged to the features. The trees mostly didn't need the help. LightGBM's average precision dipped by 0.0012 and 0.0030 at the two tree sizes with the extra features, and CatBoost gained a little on average precision while losing some recall at 1%, which is about what you'd expect from models that find their own interactions."
        },
        {
          "type": "text",
          "content": "The capacity blend chosen from development data, 25% LightGBM and 75% CatBoost, caught 334 frauds and flagged 635 legitimate applications in month 7, against 319 and 650 for unweighted LightGBM, within the same 969 reviews. That is 15 more frauds found and 15 fewer innocent applicants reviewed, a 1.05-point recall gain with a conditional interval of +0.14 to +2.26. It's a modest gain on a month we'd already looked at, so we treat it as a lead rather than a result."
        }
      ]
    },
    {
      "id": "recall",
      "title": "Chasing F2",
      "blocks": [
        {
          "type": "text",
          "content": "From there the target changed to F2, a threshold score that counts missed fraud more heavily than false alarms and has no fixed review quota or precision floor. The protocol for these studies sets the goal as better precision and recall with more weight on recall, and the beta of 2 behind F2 was our own starting preference rather than a cost ratio from any bank."
        },
        {
          "type": "text",
          "content": "A long series of follow-up studies tried focal loss, chronological stacking, XGBoost score fusion, bagged ensembles, spline-based logistic models, conditional LightGBM experts and shallow CatBoost, each with its own frozen protocol. Development F2 crept up from 0.322654 for unweighted LightGBM to 0.327802 for the balanced version, 0.328907 for an XGBoost–LightGBM fusion and 0.330881 for a bagged-anchor fusion. Month 7 went the other way. The bagged-anchor fusion scored 0.372240 there and the XGBoost fusion 0.372694, both below the unweighted LightGBM reference at 0.376884. The last two searches, the conditional experts and shallow CatBoost, ended up reselecting the same bagged-anchor fusion they had set out to beat."
        },
        {
          "type": "text",
          "content": "Not everything finished either. The first spline-logistic run stopped at its convergence check after hitting the 2,000-iteration limit on month 4, so it never produced a model, and a context-feature ablation was left incomplete, and neither one counts towards any result here."
        },
        {
          "type": "text",
          "content": "F2 also comes with a much bigger queue. Unweighted LightGBM's F2 threshold, learned on development months, flagged 4,636 applications in month 7, catching 780 frauds (54.62%) alongside 3,856 legitimate ones, compared with 969 reviews under the 1% policy. Which of those a bank should prefer depends on how many reviewers it has and what each kind of mistake costs, and the dataset doesn't supply either."
        }
      ]
    },
    {
      "id": "team",
      "title": "Several branches, one report",
      "blocks": [
        {
          "type": "text",
          "content": "The chronological and matched-K studies in this write-up sit in our main repository. Alongside them, a separate notebook branch in our group trained on months 0–4, calibrated on month 5 and evaluated months 6 and 7, mainly to look at updating a model over time. It found that refreshing the model caught 635 frauds against 633 for the frozen one at the same monthly review budget, and that recalibrating only the threshold mostly changed how many applications were flagged. Another branch looked at explanations, fairness, cost sensitivity and a review workflow. Since those used different training periods, rounding and policies, we kept them as separately labelled evidence in the report rather than one combined leaderboard."
        },
        {
          "type": "text",
          "content": "The experiment checkpoints and the final consolidation of code, report draft and slides in the main repository were committed from my account, and a teammate did the final documentation and code-guide cleanup before submission, although commits alone don't say who designed or ran what. The repository also records that ChatGPT and Codex assisted with design, implementation, checks, interpretation and drafting, with the group responsible for reviewing it."
        }
      ]
    },
    {
      "id": "limits",
      "title": "The holdout has already been used",
      "blocks": [
        {
          "type": "text",
          "content": "We wrapped up with a consolidated report draft, a slide skeleton and a script that rebuilds the report tables from the saved evidence and checks their hashes without retraining anything. The main conclusion is the plain one, that on this dataset a matched recent sample offered no reliable advantage over a matched slice of history, so there's no case for discarding older applications just because the inputs drift. Boosted trees ranked better than logistic regression at a fixed queue, engineered features mattered most for the linear model, and weighting, ranking and thresholds had to be read together."
        },
        {
          "type": "text",
          "content": "Month 7 was spent on the first study, so everything after that, the blend's 15 extra frauds included, is exploratory, and a model that happened to do better on it doesn't replace the one chosen on development data. The evidence also comes from one synthetic variant, eight coarse months and an assumption that last month's labels are always available in time. Age and other sensitive fields stayed in as predictors without a fairness audit, so none of this is a recommendation for a real review system. Checking any of it properly would take a genuinely new period of data, along with delayed labels, realistic review costs and a look at who gets flagged."
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/bank-account-fraud.webp",
  "coverAlt": "Eight stacked ridgelines in off-white on deep green, one per month of bank account applications, tracing how the number of recent applications shifts: the peaks drift from right to left over the months, ending in a narrow spike in the final month."
};

export default project;
