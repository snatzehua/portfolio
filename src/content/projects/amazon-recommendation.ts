import type { Project } from "../types";

const project: Project = {
  "slug": "amazon-recommendation",
  "title": "Amazon Review Recommendation System",
  "summary": "A group project where I worked on adding review sentiment to a neural product recommender.",
  "publishedAt": "2026-11-15",
  "period": "2025",
  "role": "Course group project · Sentiment modelling",
  "status": "Completed",
  "tags": [
    "Python",
    "TensorFlow",
    "DistilBERT",
    "NeuMF"
  ],
  "outcome": "With sentiment added, the all-users evaluation’s MAP@10 went from 0.454 to 0.697 and NDCG@10 from 0.534 to 0.704.",
  "sections": [
    {
      "id": "problem",
      "title": "More than the stars",
      "blocks": [
        {
          "type": "text",
          "content": "This was a group project for BT4222 between February and May 2025, where we built product recommenders from Amazon review data. A recommender like this usually learns from who rated what and how highly, which leaves out everything people actually wrote in their reviews, so the part I worked on was whether the review text could add something the star ratings don't. I led the sentiment side of it, scoring the review text with a pretrained language model and feeding those scores into the neural recommender alongside the rating data."
        },
        {
          "type": "text",
          "content": "[missing contribution] Identify which parts of the sampling, baselines, NeuMF models, sentiment notebooks and report were yours and which were teammates', and roughly how big the team was, since the repository is a single upload and doesn't show the split."
        }
      ]
    },
    {
      "id": "sampling",
      "title": "Most people only review once",
      "blocks": [
        {
          "type": "text",
          "content": "The data came from the Amazon Reviews collection, which has more than 500 million reviews, and we worked within its Electronics category. That figure describes the source collection; the models only ever ran on samples drawn from it. Our first sample picked 10,000 Electronics products at random and pulled every review on them, which gave 272,213 reviews from 261,513 different users, so nearly everyone in it had reviewed exactly one of our products. That's not a lot to learn anyone's taste from."
        },
        {
          "type": "text",
          "content": "Counting reviews per user across the whole Electronics file showed it wasn't just bad luck in the draw either. Of 18,286,191 reviewers, 56.43% had left a single review and 89.71% had left four or fewer. So we switched to sampling people instead of products, taking 10,000 users at random from those with at least five reviews and pulling all of their reviews along with the products they'd reviewed. That came to 95,952 reviews of 57,500 products, or 94,561 reviews after dropping 1,391 exact duplicate rows. It does mean the sample describes people who review a lot rather than the typical customer who reviews once, and even then the user–product matrix in the collaborative-filtering split was more than 99.98% empty."
        }
      ]
    },
    {
      "id": "models",
      "title": "Starting from the neighbours",
      "blocks": [
        {
          "type": "text",
          "content": "We started with the usual baselines. User-based and item-based collaborative filtering recommend what similar users liked or what resembles what you've already liked, and a content-based model compared products through TF-IDF on their descriptions, features and categories, recommending items close to the user's most recent purchase. They barely registered, with NDCG@10 of 0.0128 for user-based and 0.0009 for item-based filtering, and an NDCG@5 of 0.0086 for the content model. Those lists were picked from the whole catalogue though (49,542 products in the filtering split), so the numbers aren't on the same footing as the neural results below."
        },
        {
          "type": "text",
          "content": "The neural side followed neural collaborative filtering, where GMF multiplies learned user and item embeddings together, an MLP passes them through dense layers instead, and NeuMF combines the two branches. We set it up as predicting whether a user would rate a product four stars or more. Reviews were split 80/20 at random, each positive interaction was paired with four randomly drawn products the user hadn't reviewed as negatives, and reviews under four stars were kept as explicit negatives too. Each user's test items were then ranked by predicted score, which the notebooks report as the score across all users, so I'll call it the all-users evaluation. NeuMF came out ahead of either branch alone, with NDCG@10 of 0.536 against 0.474 for GMF and 0.506 for MLP, and MAP@10 of 0.454 against 0.376 and 0.425."
        },
        {
          "type": "text",
          "content": "We also tried initialising NeuMF from separately trained GMF and MLP weights, which in the all-users test made no real difference at 0.534 and 0.454. Rerunning the same notebooks shifts these numbers in the second decimal place anyway, since the random negatives aren't seeded, and another saved run had the plain NeuMF at 0.548 and 0.466, so gaps this small don't say much either way."
        }
      ]
    },
    {
      "id": "sentiment-scores",
      "title": "Scoring the text",
      "blocks": [
        {
          "type": "text",
          "content": "For the sentiment scores, we used DistilBERT fine-tuned on the Stanford Sentiment Treebank (SST-2), a positive-or-negative classifier, off the shelf and without any further training on Amazon reviews. Each review's title and body were cleaned (HTML stripped, lowercased, punctuation and digits removed, stopwords dropped apart from “not” and “no”, words lemmatised) and joined, so a review would reach the model looking something like “five star. great sound love zero issue”. Longer reviews were cut into overlapping 500-token windows to fit the model's limit, and a review's score was its average probability of being positive across those windows. Averaging again per user–product pair gave 94,288 scores."
        },
        {
          "type": "text",
          "content": "To see whether the scores lined up with anything, we compared them with the star ratings on a 1% sample of reviews, a little under a thousand, counting four stars or more as positive. At a 0.5 cut-off the classifier agreed with the ratings 74.2% of the time, with precision of 0.983 and recall of 0.683, and moving the threshold anywhere between 0.4 and 0.9 hardly touched the precision. So when DistilBERT called a review positive it was almost always rated highly, but it also called about a third of the highly rated reviews negative. The scores were pretty much all or nothing as well, with a median of 0.885, a lower quartile of 0.010 and an upper quartile of 0.999."
        },
        {
          "type": "text",
          "content": "There's also a BERT-LSTM notebook, which used BERT's tokenizer with an LSTM trained from scratch to sort reviews into good, neutral and bad by their stars. It spent its first three epochs at 79.6% accuracy while never predicting some of the classes, which is roughly what you get by calling every review good when about four in five of them are, and only started learning in the fourth epoch, reaching 87.1% by the fifth. Its predictions never made it into the recommender, which reads the DistilBERT scores."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain why sentiment was the form of the review text you chose to feed in, and why the team went with pretrained DistilBERT over the BERT-LSTM classifier (or whether the LSTM was only ever a comparison), since the notebooks show both but not the reasoning."
        }
      ]
    },
    {
      "id": "implementation",
      "title": "Where the score goes in",
      "blocks": [
        {
          "type": "diagram",
          "title": "Where review sentiment enters NeuMF",
          "steps": [
            {
              "label": "Review text",
              "detail": "Run the text through pretrained DistilBERT."
            },
            {
              "label": "Sentiment scores",
              "detail": "Supply the text signal as an extra model input."
            },
            {
              "label": "NeuMF",
              "detail": "Combine it with learned user–item interaction features."
            },
            {
              "label": "Product ranking",
              "detail": "Evaluate the recommended list with MAP@10 and NDCG@10."
            }
          ],
          "caption": "This traces the additional sentiment input. User and item embeddings also feed NeuMF directly."
        },
        {
          "type": "text",
          "content": "NeuMF combines a GMF interaction branch with an MLP branch, and in the sentiment version the score is concatenated onto the combined vector just before the final sigmoid layer, with the GMF and MLP parts initialised from their pretrained weights as before. Randomly drawn negatives have no review to score, so they get a neutral 0.5. The recommender learns how sentiment relates to the ranking target, which means its ranking metrics don't measure the sentiment classifier's accuracy."
        },
        {
          "type": "text",
          "content": "We also tried using sentiment to clean the data instead of feeding it in, dropping the 1,718 reviews rated under four stars whose text still scored as positive and treating them as outliers. NeuMF barely moved, at 0.541 for NDCG@10 and 0.459 for MAP@10 against 0.534 and 0.454 without the cleaning."
        }
      ]
    },
    {
      "id": "results",
      "title": "The gain in that evaluation",
      "blocks": [
        {
          "type": "text",
          "content": "With sentiment added, MAP@10 rose from 0.454 to 0.697 and NDCG@10 from 0.534 to 0.704 in the all-users evaluation, against the pretrained NeuMF without it. Test accuracy went from 0.818 to 0.900 and AUC from 0.598 to 0.710 along with it, and a second saved run landed in the same place at 0.699 and 0.700."
        },
        {
          "type": "text",
          "content": "The problem is where the test scores come from. The sentiment for each test pair is taken from that pair's own review, the same review whose star rating decides whether it counts as a positive, while every randomly drawn negative sits at exactly 0.5. Given how closely the scores followed the ratings in the check above, the model can separate a lot of positives from negatives just by reading that one input, so the jump says more about review text agreeing with its own stars than about the recommender getting better at suggesting products someone hasn't reviewed yet, which is exactly when there'd be no review to score."
        },
        {
          "type": "text",
          "content": "[missing evidence] Add whether the team's report or presentation noted that the test-time sentiment came from the held-out review itself, so this account matches what we concluded at the time and not only what the notebooks show now."
        }
      ]
    },
    {
      "id": "limits",
      "title": "One review at a time",
      "blocks": [
        {
          "type": "text",
          "content": "We also ran a leave-one-out evaluation, following the paper our report referenced, which holds out each user's most recent review and ranks that product against 100 products they hadn't reviewed. It's a much stricter test and the scores showed it, with the pretrained NeuMF at HR@10 of 0.193, NDCG@10 of 0.122 and MAP@10 of 0.100, so the held-out product made the top ten for roughly one user in five. A NeuMF trained without the pretrained weights did a little better at 0.233, 0.140 and 0.112, with MLP and then GMF behind it, although those came from separate runs with their own random negatives."
        },
        {
          "type": "text",
          "content": "There's no sentiment run under leave-one-out, and copying the same setup across wouldn't really fix anything, since the held-out review would still be supplying its own score. A fairer version would build each pair's sentiment only from text available before the held-out review, like the user's earlier reviews or other people's reviews of the product, and that's the comparison that would show whether the reviews actually make the recommendations better. The project finished with the module, and that run isn't among the saved notebooks."
        }
      ]
    }
  ],
  "cover": "/images/projects/banners/amazon-recommendation.webp",
  "coverAlt": "The letters AMZN, centred, picked out at full strength in a faded grid of 660 real Amazon review star ratings that fills the banner; each review's filled stars are coloured by the project's sentiment score, green for likely positive and clay for likely negative, so some five-star reviews appear in clay.",
  "repository": "https://github.com/snatzehua/bt4222"
};

export default project;
