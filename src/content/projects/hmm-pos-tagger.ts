import type { Project } from "../types";

const project: Project = {
  "slug": "hmm-pos-tagger",
  "title": "HMM Part-of-Speech Tagger",
  "summary": "A Python tagger comparing word-by-word predictions with an HMM that uses the surrounding tag sequence.",
  "publishedAt": "2026-10-30",
  "period": "2025",
  "role": "Machine-learning project",
  "status": "Completed",
  "tags": [
    "Python",
    "HMM",
    "Viterbi"
  ],
  "outcome": "The project compares independent-word baselines with Viterbi decoding using smoothed probabilities.",
  "sections": [
    {
      "id": "problem",
      "title": "Homework, with hashtags",
      "blocks": [
        {
          "type": "text",
          "content": "This was a group project for BT3102 (Computational Methods for Business Analytics) in March and April 2025, done in a team of four, and the brief was fairly specific: build a part-of-speech tagger for tweets inside the framework of a hidden Markov model, without any external packages or resources. The handout pitched it as the upstream step for tweet sentiment analysis, where knowing which words are nouns, verbs or usernames comes before anything downstream tries to work out whether people like a brand or a stock. It also came with a warning that the tweets were real and might contain rude words (“for the constitutionally fragile: you are hereby forewarned”)."
        },
        {
          "type": "text",
          "content": "We were given 1,101 labelled training tweets (15,582 tokens, one token and its tag per line, with a blank line between tweets), a development set of 99 tweets (1,378 tokens) with the answers in a separate file, and a list of 25 tags. They aren't quite the tags from school grammar either. Alongside nouns (N), verbs (V) and determiners (D), there are tags for @-mentions (@), URLs (U), hashtags (#), numbers ($), emoticons (E), proper nouns (^) and a few fused forms, and the handout's own example was “wat wearin 4 the party”, where “4” is a preposition. So a plain dictionary lookup was never going to get very far."
        },
        {
          "type": "text",
          "content": "Success was measured the way the course measured it, as the share of development tokens tagged correctly using the evaluate function from the skeleton code, with the course saying it would grade the code on more tweets from the same domain. The questions also built on each other, from two word-by-word baselines to a full HMM with Viterbi decoding and finally an improved version of our own, which is roughly the order this write-up follows."
        },
        {
          "type": "text",
          "content": "Going by our shared repository, my own folder held a first pass at every question, including the per-tag error breakdown and a version of the tweet clean-up that ended up in the final tagger, and my later commits to our combined file fixed how sentence endings were counted. The linked repository is the combined team version, which I put on my own GitHub that August."
        },
        {
          "type": "text",
          "content": "[missing contribution] Confirm how the four of us split the questions and who assembled the final combined file, since the shared history shows several of us writing parallel versions of the same functions."
        }
      ]
    },
    {
      "id": "naive-baselines",
      "title": "One word at a time",
      "blocks": [
        {
          "type": "text",
          "content": "The first two questions ignored context completely. For each word, the tagger looks up how often each tag produced that word in training and picks a tag on that basis alone. The first version picks the tag j that makes the word most likely, b_j(w) = P(word | tag), with additive smoothing so that a word missing from training still gets a small probability under every tag. All unseen words collapse into a single <UNK> entry, which is where the +1 in the denominator comes from."
        },
        {
          "type": "latex",
          "content": "b_j(w) = P(x = w \\mid y = j) = \\frac{\\operatorname{count}(y = j \\to x = w) + \\delta}{\\operatorname{count}(y = j) + \\delta\\,(|V| + 1)}",
          "caption": "Smoothed output (emission) probability, as specified in the handout. |V| is the number of distinct training words (5,763 here) and δ is the smoothing constant."
        },
        {
          "type": "text",
          "content": "The handout suggested trying δ of 0.01, 0.1, 1 or 10. A note I left in my notebook says the first naive approach did best at δ = 10, at the cost of the second, and that 0.1 was the most balanced across the two, so 0.1 is what every version after that uses."
        },
        {
          "type": "text",
          "content": "That first version got 900 of the 1,378 development tokens right (65.3%), and every one of those came from a word it had seen before. Asking which tag makes an unseen word most likely is kind of the wrong question, because the smoothed <UNK> probability is biggest for whichever tag has the smallest count, so all 381 unseen development tokens were confidently tagged M, a tag that turns up exactly twice in the whole training set. None of them were M."
        },
        {
          "type": "text",
          "content": "The second version flips the question around to P(tag | word). By Bayes' rule that's proportional to the same emission probability multiplied by how common the tag is overall, and P(word) is the same for every tag so it drops out of the comparison. With a smoothed tag prior, rare tags stop winning by default and accuracy went up to 955 of 1,378 (69.3%), although an unseen word now just gets the most common tag in training, which is V, so only the 43 unseen tokens that really were verbs came out right."
        },
        {
          "type": "latex",
          "content": "j^* = \\arg\\max_j P(y = j \\mid x = w) = \\arg\\max_j\\; b_j(w)\\,\\frac{\\operatorname{count}(y = j) + \\delta}{N + 1 + \\delta K}",
          "caption": "Naive approach 2 as implemented. N is the number of training tokens and K the number of tags, so the denominator is the same for every tag; only the smoothed tag count changes the ranking."
        }
      ]
    },
    {
      "id": "implementation",
      "title": "The probabilities behind the tags",
      "blocks": [
        {
          "type": "text",
          "content": "The HMM treats the tags as a hidden sequence we never see directly and the words as what each tag emits. On top of the output probabilities from before, it needs transition probabilities a_{i,j}, the chance that tag j follows tag i, including a START state (*) before the first word and a STOP state after the last. The probability of a whole tweet and its tags is then just the product of every transition and every emission along the way."
        },
        {
          "type": "latex",
          "content": "P(x_1, \\dots, x_n, y_1, \\dots, y_n) = \\prod_{t=0}^{n} a_{y_t, y_{t+1}} \\prod_{t=1}^{n} b_{y_t}(x_t), \\qquad y_0 = \\ast,\\; y_{n+1} = \\text{STOP}",
          "caption": "The HMM joint likelihood from the handout: one transition into each tag and out of the last one into STOP, and one emission per word."
        },
        {
          "type": "image",
          "src": "/images/projects/pos-tagger.svg",
          "caption": "Illustrative HMM structure: hidden tags connect to the next tag and emit observed words. This is a method diagram, not model output."
        },
        {
          "type": "text",
          "content": "Counting these from the training file is mostly bookkeeping, walking down each tweet with a running previous tag that starts at * and recording a transition into STOP whenever a blank line closes a tweet. Transitions are smoothed the same way as the emissions, with δ = 0.1 spread over the 25 tags (strictly, STOP is a 26th destination the denominator doesn't count, so each row of the saved transition table adds up to slightly more than one, up to about 1.03 for the rarest tags)."
        },
        {
          "type": "text",
          "content": "There was one counting bug worth mentioning. A block meant to add a final STOP when the training file doesn't end on a blank line had ended up inside the loop in our combined file, so it recorded a STOP after every single word. I took it out on 7 April, the day before the deadline, and the slightly awkward bit is that the fix cost us accuracy, with the saved development predictions going from 1,043 to 1,036 correct for the plain HMM and from 1,130 to 1,127 for the improved one. The fix stayed in anyway."
        }
      ]
    },
    {
      "id": "decoding",
      "title": "Keeping only the winners",
      "blocks": [
        {
          "type": "text",
          "content": "With those two tables, the best tagging for a tweet is the one that maximises that product, but trying every sequence isn't really an option, since the longest development tweet has 33 tokens and therefore 25³³ possible taggings. Viterbi gets around this by walking through the tweet one word at a time and, for each tag, keeping only the best-scoring partial sequence that ends in it, along with a backpointer to the tag before it. After the last word it adds the transition into STOP, picks the best final tag and follows the backpointers back to the start."
        },
        {
          "type": "latex",
          "content": "v_1(j) = a_{\\ast, j}\\, b_j(x_1), \\qquad v_t(j) = \\max_i \\; v_{t-1}(i)\\, a_{i,j}\\, b_j(x_t), \\qquad \\text{best score} = \\max_i \\; v_n(i)\\, a_{i,\\text{STOP}}",
          "caption": "The Viterbi recurrence as implemented: v_t(j) is the best score of any partial tagging that ends in tag j at word t, and the backpointer stores the i that achieved it."
        },
        {
          "type": "diagram",
          "title": "Viterbi at each word",
          "steps": [
            {
              "label": "Previous scores",
              "detail": "Keep the best partial path ending in each tag."
            },
            {
              "label": "Score transitions",
              "detail": "Multiply by transition and current-word emission scores."
            },
            {
              "label": "Keep each winner",
              "detail": "Store the best score and predecessor per current tag."
            },
            {
              "label": "Recover the path",
              "detail": "After the final word, follow backpointers to the start."
            }
          ],
          "caption": "Steps 1–3 repeat for every word. The recurrence takes O(TK²) for T words and K tags, rather than enumerating Kᵀ tag sequences."
        },
        {
          "type": "text",
          "content": "The plain HMM got 1,036 of 1,378 development tokens right (75.2%), against 69.3% for the better naive version, and nearly all of that gain came from words it hadn't seen. On words that were in training it was actually slightly worse than the naive version (901 against 912 of 997), where the neighbouring tags can outvote a word's usual tag, but on unseen words it went from 43 to 135 of 381, since a word with no useful emission probabilities can still be placed by the tags around it."
        },
        {
          "type": "text",
          "content": "The implementation multiplies raw probabilities rather than adding logs, which is the usual worry with Viterbi since the scores shrink with every word. Recomputing each saved best path's score from the saved tables, the lowest in the development set comes out around 10⁻¹⁰⁰, which is tiny but nowhere near where double-precision floats give out (around 10⁻³⁰⁸). Inputs much longer than a tweet would still want log probabilities."
        }
      ]
    },
    {
      "id": "decisions",
      "title": "Every username is @USER",
      "blocks": [
        {
          "type": "text",
          "content": "The last question asked for improvements, still within an HMM and without outside resources. I'd already noted while doing the naive versions that collapsing usernames and numbers would help, even though the question hadn't asked for it, and the per-tag breakdown of the plain HMM pointed the same way. It got 34 of 62 @-mentions, 13 of 27 URLs and 8 of 24 numbers right, which is a lot of misses for tokens you can spot from their first few characters, and most of them were unseen words, since every username and link is different."
        },
        {
          "type": "text",
          "content": "So the improved tagger normalises every token before counting or decoding. It lowercases everything, turns anything starting with @ into @USER, anything containing http://, https:// or www. into URL, and anything with a digit in it, or a spelled-out number from zero to a billion, into NUMBER (with “<3” explicitly excused, since a heart isn't a number). That shrank the training vocabulary from 5,763 distinct tokens to 3,902. Viterbi also doesn't get a say for those three anymore, as an @USER is forced to @, a URL to U and a NUMBER to $, with the score reset at that word and the backpointer pointing at whichever previous tag was ahead, so the transition into the forced tag never gets scored."
        },
        {
          "type": "text",
          "content": "That took the development set to 1,127 of 1,378 (81.8%), 91 more than the plain HMM. 58 of those came straight from the forced tags, with @-mentions, URLs and numbers going to 62 of 62, 27 of 27 and 24 of 24, and the other 33 were smaller gains spread across verbs, nouns, adjectives, adverbs and punctuation that came with the lowercased, smaller vocabulary, minus two hashtags that got worse."
        },
        {
          "type": "text",
          "content": "The number rule is blunter than it looks. Forcing every token with a digit to $ also caught “2” used as a preposition and as an adverb, “3pk”, a “0” that was actually an emoticon and hashtags like “#2010” and “#b2b”, and the spelled-out list meant “one” as a noun went too, so 9 of the 122 forced development tokens were wrong. The training data had sort of warned us, since 90 of the 310 training tokens the rule turns into NUMBER aren't tagged $ at all. A couple of other collapses, for “rt” and “...”, are still sitting commented out in my notebook."
        },
        {
          "type": "text",
          "content": "[missing decision rationale] Explain why the three token types were forced to a tag rather than left for the HMM to learn after collapsing, and why the rules for “rt” and “...” were dropped, since the shared history records neither choice."
        }
      ]
    },
    {
      "id": "scope",
      "title": "Marking our own homework",
      "blocks": [
        {
          "type": "text",
          "content": "All of these numbers come from the 99-tweet development set, the same one we used to pick δ and to see whether each improvement helped, so they're more flattering than a fresh sample would be, and 99 tweets isn't a lot to begin with. The course's own grading on more tweets from the same domain is the closer thing to an honest test."
        },
        {
          "type": "text",
          "content": "[missing evidence] Add the score on the course's held-out tweets or the project grade, if either was returned, since every figure here comes from the development set we tuned against."
        },
        {
          "type": "text",
          "content": "The errors that are left are mostly the harder ones. Nouns are still the biggest single loss (123 of 188 right), mixed up with determiners, adjectives, prepositions, verbs and proper nouns, proper nouns themselves only land 35 of 78 times, and G, the catch-all tag for abbreviations and odds and ends, gets 2 of 12. Beyond the three forced types the tagger has no sense of what a word looks like, so an unseen word's only clue is the tags beside it."
        },
        {
          "type": "text",
          "content": "The project ended with the course submission in April 2025. In August I put the combined code, its saved probability tables and its predictions in my own repository, and rerunning pos_tagger.py there reproduces the four saved prediction files exactly, with the same 65.3%, 69.3%, 75.2% and 81.8%."
        }
      ]
    }
  ],
  "repository": "https://github.com/snatzehua/pos-tagger",
  "cover": "/images/projects/banners/hmm-pos-tagger.webp",
  "coverAlt": "The letters HMM spelled in deep green squares at the centre of a mosaic of the tagger’s tag-transition probabilities that runs to both edges; every square is shaded by its saved probability, darker for likelier transitions."
};

export default project;
