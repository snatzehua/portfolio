import type { Project } from "../types";

const project: Project = {
  "slug": "bitcoin-fraud-graph",
  "title": "Bitcoin Transaction Fraud Detection",
  "summary": "My BT4012 competition entry, combining transaction features and graph models to identify illicit Bitcoin transactions.",
  "publishedAt": "2026-11-15",
  "period": "2026",
  "role": "Individual course competition",
  "status": "Completed",
  "tags": [
    "Python",
    "LightGBM",
    "GraphSAGE",
    "GAT",
    "PyTorch"
  ],
  "outcome": "My selected LightGBM, GraphSAGE and GAT blend scored 0.95113 ROC AUC on the private competition split.",
  "aiGenerated": true,
  "sections": [
    {
      "id": "problem",
      "title": "The later transactions were different",
      "blocks": [
        {
          "type": "text",
          "content": "BT4012, the Fraud Analytics module I took in Semester 1 of AY2026/27, ran an in-class Kaggle competition on spotting illicit Bitcoin transactions, and I entered it on my own. The data follows the layout of the public Elliptic dataset, so each transaction comes with 165 anonymised, standardised features, a time step from 1 to 49, and a place in a directed graph of 234,355 edges showing where the money flowed. Training covers steps 1 to 35 and the test set is steps 36 to 49, which meant every prediction I submitted was about a later period than anything I had labels for."
        },
        {
          "type": "text",
          "content": "Most of the training file isn't labelled either. Of its 141,772 transactions, only 31,235 have a label, and 3,644 of those are illicit, so roughly 11.7% of what I could learn from was fraud. That share also swings around a lot from one step to the next, from under 2% in the first six steps to as much as 36% in some later ones, and the test period includes step 43, where the original Elliptic data marks a dark-market shutdown. I ran the experiments between 18 and 23 October 2026, before the competition closed on the 24th. Claude Code and OpenAI Codex helped throughout, with the code, running and analysing the experiments and drafting the report and documentation (my AI usage declaration for the module says as much), and most of the numbers below come from the experiment log kept along the way."
        },
        {
          "type": "image",
          "src": "/images/projects/technical/bitcoin-timeline.png",
          "alt": "Bar chart of labelled licit and illicit training transactions for time steps 1 to 35, grey bars for unlabelled test transactions in steps 36 to 49, and a line showing the illicit share in training rising and falling sharply between steps.",
          "caption": "Original project data-audit figure: labelled training transactions by time step, hidden-label test transactions in grey, and the changing illicit share in training. It explains the temporal validation problem; it is not model performance or a post-hoc reconstruction of test labels.",
          "technical": true,
          "dimensions": {
            "width": 1920,
            "height": 1120
          }
        }
      ]
    },
    {
      "id": "data",
      "title": "Half a graph",
      "blocks": [
        {
          "type": "text",
          "content": "The graph had a quirk that ended up shaping almost every graph feature I built. Every edge joins two transactions in the same time step, so each step is really its own separate graph, and in training the unlabelled transactions are still sitting in it. In the test period they aren't. 24,245 edges point from a test transaction to something that isn't in either file, and another 34,192 have both ends missing, which reads like the organisers kept only the formerly labelled test transactions and dropped the rest. A test transaction's neighbourhood is therefore a lot sparser than a training transaction's, and a naive neighbour average would mean one thing in training and another in test."
        },
        {
          "type": "text",
          "content": "So I computed neighbour features on what I called the visible graph, the labelled training transactions plus the test transactions, and kept the plain degree counts on the full edge list since those were consistent in both periods. The graph was clearly worth the trouble, too. Illicit transactions cluster tightly around shared hubs, and 23.4% of an illicit transaction's links went to other illicit transactions, against 1.5% for a licit one, so knowing who a transaction traded with says a fair bit about it. Most illicit transactions only have one link, though, and the clusters form around a small group of illicit hubs with somewhere between 30 and 150 links each."
        },
        {
          "type": "image",
          "src": "/images/projects/bitcoin-fraud-graph/neighbourhood.webp",
          "alt": "Left, stacked bars of where each class's links go: for illicit transactions 17% to licit, 23% to illicit and 59% to unknown neighbours; for licit transactions 53% to licit, a sliver to illicit and 45% to unknown. Right, log-scale degree distributions for licit, illicit and unknown transactions, with medians of 2, 1 and 2 links.",
          "caption": "Original data-audit figure from the training data. Left: the share of each class's links going to licit (blue), illicit (orange) and unlabelled (grey) neighbours. Right: the share of transactions with at least a given number of links, on log scales. It describes the training graph, not model output.",
          "technical": true,
          "dimensions": {
            "width": 2080,
            "height": 800
          }
        },
        {
          "type": "image",
          "src": "/images/projects/bitcoin-graph.webp",
          "alt": "Network drawing of all 1,653 transactions in time step 28, mostly grey unlabelled chains with a blue cluster of licit transactions and smaller orange clusters of illicit ones, beside a zoomed view of the 107 transactions within three hops of one illicit hub.",
          "caption": "Original data-audit figure. Left: every transaction in time step 28 (1,369 unlabelled in grey, 199 licit in blue, 85 illicit in orange), which form one connected graph. Right: the 107 transactions within three hops of one illicit hub. It shows the data structure, not model predictions.",
          "technical": true,
          "dimensions": {
            "width": 1400,
            "height": 700
          }
        }
      ]
    },
    {
      "id": "baseline",
      "title": "Top marks on the past",
      "blocks": [
        {
          "type": "text",
          "content": "My first submission was a plain LightGBM on all 165 features and all 35 training steps. It scored 0.9966 ROC AUC averaged over two time-based validation folds (train on steps 1 to 23 and score 24 to 29, then train on 1 to 29 and score 30 to 35) and 0.94067 on the public leaderboard, which put it at about 67th of the 71 teams there at the time. I never actually got the Evaluation page through the Kaggle CLI, so ROC AUC as the leaderboard metric is an inference from how the scores behaved, although the scores leave little room for anything else. A Random Forest I tried scored 0.92120, a whole 0.00001 above the Kaggle-provided baseline, so the provided baseline was very likely a Random Forest as well."
        },
        {
          "type": "text",
          "content": "The gap between 0.997 in validation and 0.941 on the leaderboard was the first real sign that the problem was drift rather than the model. I spent the next while trying to give the tree model more to work with anyway. I added 377 hand-built graph columns (directional neighbour means, two-hop means and the contrast between a transaction and its neighbours), dropped the 30 features that most clearly separated training from test, and tried a LightGBM, XGBoost and Random Forest ensemble, and none of them beat the baseline in validation."
        },
        {
          "type": "text",
          "content": "I also wrote a per-step PageRank on the visible graph in both directions and checked it against networkx (the largest difference was 1.2e-10). On their own the four PageRank features only reached 0.56 to 0.61 AUC, and adding them nudged validation down from 0.9966 to 0.9957, so I dropped them. Fraud here clustered locally, and the dataset's precomputed one-hop neighbour features already caught most of that, so a measure of global centrality didn't have much left to add."
        },
        {
          "type": "text",
          "content": "A few features (feat_100, feat_101 and feat_103) turned out to rise almost in a straight line with the time step, with feat_101 having an R² of 0.989, which raised the worry that the trees were using them as a hidden clock. When I checked with SHAP values, they took only 1.1% of the model's attention. About 72% went to the transaction's own 93 local features and most of the rest to the precomputed neighbour summaries, so the drift was coming from somewhere less convenient."
        }
      ]
    },
    {
      "id": "recency",
      "title": "Less history, better scores",
      "blocks": [
        {
          "type": "text",
          "content": "Looking at the strongest single features block by block, they were losing their edge inside the training period itself. feat_53, for example, separated fraud at 0.891 AUC in steps 15 to 21 but only 0.815 in steps 29 to 35, and the other top features faded by similar amounts. If the way fraud showed up in the features was already changing before step 35, the older steps were probably teaching the model patterns that no longer held."
        },
        {
          "type": "text",
          "content": "Training LightGBM on only the last 15 steps (21 to 35, 12,346 labelled transactions instead of 31,235) made no difference in validation, but lifted the public score from 0.94067 to 0.94663, and the later private scores for those two submissions went from 0.93684 to 0.94192. A 10-step window dropped to 0.93204 and a 20-step one landed at 0.94296, so 15 looked like the sweet spot, although each of those was a single seed, and tuning the window against the public leaderboard risked just fitting the public split."
        },
        {
          "type": "text",
          "content": "Self-training was the clearest case of validation pointing the wrong way. I let the 15-step model label the test rows it was confident about and retrained on them, and in validation those pseudo-labels were about 99% accurate and the AUC rose to 0.9977, my best validation score up to then. On the leaderboard it fell to 0.93033. The shift into the test period was much larger than anything inside training, so the model's confident test predictions were wrong more often, and self-training just taught it its own mistakes."
        }
      ]
    },
    {
      "id": "models",
      "title": "Using the transaction and its neighbours",
      "blocks": [
        {
          "type": "text",
          "content": "Next I tried other kinds of model on the same 15-step window. I wrote a GraphSAGE directly in PyTorch without a graph library, where each layer combines a transaction's own representation with the mean of its outgoing and incoming neighbours, two layers deep, on the visible graph. Running it next to LightGBM in the same Python process crashed or hung on my Mac, since PyTorch and LightGBM each bring their own OpenMP runtime, so the tree and neural models ended up in separate processes that pass saved predictions to each other."
        },
        {
          "type": "text",
          "content": "On its own GraphSAGE was clearly weaker, at 0.9655 in validation against LightGBM's 0.9967, and blending the two dropped validation to 0.9922. On the public leaderboard, though, the 1:1 blend scored 0.95584, the biggest single jump of the project, while CatBoost alone scored 0.94350 and LightGBM with CatBoost 0.94736. Validation had ranked those three in exactly the reverse order. GraphSAGE ordered the test transactions quite differently from LightGBM (a rank correlation of about 0.50), and the best explanation I had was that their errors partly cancelled in the drifted period, maybe because fraud rings stay connected even as their feature values move."
        }
      ]
    },
    {
      "id": "validation",
      "title": "Validation in reverse",
      "blocks": [
        {
          "type": "text",
          "content": "Across my first nine submissions, validation AUC and the public score had a Spearman correlation of −0.23, which is to say validation was no help at all for picking between them. I tried rebuilding it. Re-running each submitted model from eight earlier cutoffs, I compared 40 scoring schemes, and the best one trained up to step 17 and scored steps 18 to 35. That brought validation AUCs down into the leaderboard's range and raised the correlation to 0.63, and it got all 18 comparisons between good and clearly bad models right, but only 6 of 11 between good models. When I shuffled the leaderboard scores, the best of 40 schemes still reached at least 0.63 about 31% of the time, so even that improvement wasn't convincing, and it got all five comparisons between the GraphSAGE blend and another good model wrong."
        },
        {
          "type": "text",
          "content": "I ended up treating it as a filter for clearly bad tree ideas, with the leaderboard deciding between good ones. It did catch graph smoothing, where I averaged each transaction's blended score with its neighbours'. That cost 0.014 on the public leaderboard, about three times what validation predicted, but at least in the right direction, and it made sense since both models already used neighbour information and 43% of a fraud node's labelled neighbours were licit. Ranking features within each time step did far worse in validation and never got submitted. Later on even the filter role fell apart for graph models."
        },
        {
          "type": "text",
          "content": "Throughout all of this I kept the graph features on the visible graph so the validation folds and the test period saw comparable neighbourhoods, never used the time step itself as a feature, fixed the number of boosting rounds instead of early-stopping on the folds, and averaged the neural models over several seeds so one run didn't decide anything."
        }
      ]
    },
    {
      "id": "graph-models",
      "title": "More graph, mostly less gain",
      "blocks": [
        {
          "type": "text",
          "content": "Since GraphSAGE was the one thing that had helped, I tried other graph models as blend partners. GAT, which weights each neighbour's message with a learned attention score, blended 1:1 with LightGBM for 0.95573, effectively a tie, and a 2:1:1 blend of LightGBM, a 10-seed GraphSAGE and GAT edged up to 0.95627. A third GraphSAGE layer added nothing. APPNP, which spreads an MLP's scores ten hops across the graph, scored 0.93173. Its first version had no self-loops, so the quarter of transactions with no neighbours all collapsed into the middle of the ranking, and fixing that helped it in validation but obviously not enough. It was basically a stronger version of the smoothing that had already hurt."
        },
        {
          "type": "text",
          "content": "The longer-horizon validation rated APPNP the best of everything, which is how I found out it couldn't be trusted for graph models either. The same thing happened with a domain-adversarial GraphSAGE that tried to make training and test transactions look alike, which also topped that validation and then scored 0.94863. I also tried correcting each test step's scores to an estimated fraud rate, which would have helped a fair bit if I'd known the true rates (+0.021 in validation with them), but the estimates were worst in exactly the drifted steps, so every strength I tried made things worse and I didn't submit it."
        },
        {
          "type": "text",
          "content": "What did work was making GraphSAGE more different from LightGBM rather than more elaborate. Giving it only the 93 local features, so it had to build its own neighbourhood view instead of reading the dataset's precomputed summaries, made it the strongest GraphSAGE on its own and the least correlated with the others. Blended 1:1 with a 5-seed LightGBM it scored 0.95938, my best public score. Swapping in the 5-seed LightGBM for the 2:1:1 blend scored 0.95641, basically the same as the single seed, though it was the steadier choice for a final pick."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "The blend and the training window",
      "blocks": [
        {
          "type": "text",
          "content": "Every final candidate trained on the 15 most recent labelled steps, because including older history had lowered the later-period scores. Within each model family I averaged the seeds' predictions, then converted each family's predictions to percentile ranks before combining them."
        },
        {
          "type": "text",
          "content": "The models produce scores on different scales, so blending their ranks gives them a shared ordering to agree or disagree on. What comes out is good for ranking transactions against each other, but I wouldn't read it as a calibrated probability of fraud, since the rank step throws that information away."
        },
        {
          "type": "text",
          "content": "I did check that this wasn't just superstition. Averaging probabilities instead of ranks for the LightGBM and GraphSAGE blend scored 0.95507 against 0.95584, and a handful of other weightings were within noise of each other too, so the blend weights were never where the gains came from."
        }
      ]
    },
    {
      "id": "limits",
      "title": "The selected submission",
      "blocks": [
        {
          "type": "text",
          "content": "The plan in my experiment log was to pick two genuinely different approaches for the private leaderboard rather than my top two public scores, with the local-feature GraphSAGE blend (#16) as the primary and either the 2:1:1 LightGBM, GraphSAGE and GAT blend (#18) or the tree-only LightGBM and CatBoost blend (#8) as the hedge. The result recorded for my final selection is #18, the 5-seed LightGBM, 10-seed GraphSAGE and GAT blend, at 0.95113 ROC AUC on the private split."
        },
        {
          "type": "text",
          "content": "The private split didn't agree with the public one any more than my validation had. #16, my best public score at 0.95938, scored 0.94573 privately, and the plain LightGBM and GraphSAGE blend from 20 October (#9) would have been my best private result at 0.95294, but I didn't select it. I'm using the selected submission's result here rather than picking the best private score after the fact from all 18. It's also a ranking score on one held-out set of anonymised transactions, so it says how well the blend ordered this competition's test period, not how a deployed fraud system would do."
        },
        {
          "type": "text",
          "content": "The competition ended with a few ideas still on the list, like local-feature versions of GAT and temporal graph models, and the neural models never got proper tuning (no learning-rate or epoch search)."
        }
      ]
    }
  ],
  "repository": "https://github.com/snatzehua/bt-4012-competition-2026",
  "cover": "/images/projects/banners/bitcoin-fraud-graph.webp",
  "coverAlt": "Anonymised Bitcoin transaction graph at time step 28 filling a blue-slate banner: licit transactions in off-white, illicit in orange-gold clay, unlabelled in slate grey. Data structure, not model predictions."
};

export default project;
