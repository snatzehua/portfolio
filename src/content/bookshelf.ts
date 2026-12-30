/*
 * Bookshelf: papers, articles, talks and other links the author has read, shown on /reading (grouped by
 * category) and drawn on the homepage. Only add things you have finished; there is no reading status.
 *
 * How to add an entry: append an object to `entries` below, in any order (the shelf sorts newest first by `addedAt`).
 *   {
 *     title: "Title as published",
 *     url: "https://…",            // external https link; each URL may appear only once
 *     source: "Author or publisher",
 *     type: "paper",               // one of bookshelfTypes in ./types.ts; sets the object drawn on the homepage
 *     category: "ai-ml",           // one of bookshelfCategories: ai-ml, data-finance, software, society
 *     addedAt: "YYYY-MM-DD",       // the day you added it
 *     highlight: true,             // optional: one of your highlights, drawn on the homepage shelf (at most 12)
 *     spine: "Short title",        // optional: what the drawn spine says (at most 60 characters); without it, the
 *                                  // title up to its first colon, or the whole title
 *   },
 * Then run `npm run check:content`. Category groups appear automatically for categories with entries.
 */
import { bookshelfCategories, type BookshelfCategory, type BookshelfEntry } from "./types";

const entries: BookshelfEntry[] = [
  { title: "Jevlike: train a small model that chooses among a changing list of text options", url: "https://github.com/vinnylarouge/jevlike", source: "vinnylarouge on GitHub", type: "tool", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "flashtex: a fast (La)TeX compiler and IDE written in Rust", url: "https://github.com/flash-tex/flashtex", source: "flash-tex on GitHub", type: "tool", category: "software", addedAt: "2026-12-02" },
  { title: "It’s been a few days since we launched GPT-6 Astra", url: "https://www.linkedin.com/posts/ianhojy_its-been-a-few-days-since-we-launched-gpt-ugcPost-7503644739582435328-Sz5e/", source: "ianhojy on LinkedIn", type: "other", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Don’t be fooled—LLMs don’t reason", url: "https://www.technologyreview.com/2026/10/02/1145639/dont-be-fooled-llms-dont-reason/", source: "MIT Technology Review", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Better Harnesses, Smaller Models: Building 90% Cheaper Agents via Automated Harness Adaptation", url: "https://arxiv.org/abs/2607.08938v1", source: "Chenyang Yang et al., arXiv", type: "paper", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "How Claude’s text watermarking works", url: "https://www.anthropic.com/news/claude-text-watermark", source: "Anthropic", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "MeMo: Memory as a Model", url: "https://arxiv.org/abs/2605.15156", source: "Ryan Wei Heng Quek et al., arXiv", type: "paper", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Turn artifacts into Mac and Windows apps", url: "https://claude.com/resources/articles/install-as-app", source: "Claude by Anthropic", type: "article", category: "software", addedAt: "2026-12-02" },
  { title: "AI Is Speedrunning India’s Economic Demise", url: "https://www.youtube.com/watch?v=4hPRHFTY08I", source: "Economics Explained", type: "video", category: "data-finance", addedAt: "2026-12-02" },
  { title: "Got an AI engineer interview in the next 24 hours?", url: "https://www.linkedin.com/posts/nvedd_got-an-ai-engineer-interview-in-the-next-share-7530548284889882624-471y/", source: "Dr. Nihir Vedd on LinkedIn", type: "other", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Why government is slow — and how to fix it", url: "https://www.ted.com/talks/li_hongyi_why_government_is_slow_and_how_to_fix_it", source: "Li Hongyi, TED", type: "video", category: "society", addedAt: "2026-12-02" },
  { title: "Policy on the AI Exponential", url: "https://darioamodei.com/post/policy-on-the-ai-exponential", source: "Dario Amodei", type: "essay", category: "society", addedAt: "2026-12-02" },
  { title: "Singapore should be trying to reduce divorces, not just get more people to date", url: "https://www.linkedin.com/posts/adrielyongcj_singapore-should-be-trying-to-reduce-divorces-share-7526811754580987904-5DRD/", source: "Adriel Yong on LinkedIn", type: "other", category: "society", addedAt: "2026-12-02" },
  { title: "CPU-ARC: Agentic Reasoning Caching for on-CPU Reasoning Reuse", url: "https://arxiv.org/abs/2611.09891", source: "Peter Belcak et al., arXiv", type: "paper", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Clouds Against Humanity: learn cloud security by building it", url: "https://github.com/ChiefGyk3D/Clouds-Against-Humanity", source: "ChiefGyk3D on GitHub", type: "tool", category: "software", addedAt: "2026-12-02" },
  { title: "Frontier Design: Evaluating AI on Real World Design Tasks", url: "https://contralabs.com/frontierdesign/blog", source: "Frontier Design Benchmark, Contra Labs", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Building always-on agents", url: "https://claude.com/resources/articles/building-always-on-agents", source: "Claude by Anthropic", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "LongCapHarness: Capability-Guided Auto-Harnessing for Long-Context Reasoning", url: "https://arxiv.org/abs/2611.10463v1", source: "Tao Zhang et al., arXiv", type: "paper", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "PageIndex: document index for vectorless, reasoning-based RAG", url: "https://github.com/VectifyAI/PageIndex", source: "VectifyAI on GitHub", type: "tool", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Frontier quality at 1% of the cost: a production benchmark of LLM classifiers", url: "https://airbnb.tech/ai-ml/frontier-quality-at-1-of-the-cost-a-production-benchmark-of-llm-classifiers/", source: "Airbnb Tech Blog", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "Siri AI is now open to all developers", url: "https://developer.apple.com/news/?id=gdk2umrf", source: "Apple Developer", type: "article", category: "software", addedAt: "2026-12-02" },
  { title: "British fintech Revolut slashes AI coding costs 10x by cutting out Claude and going self-hosted", url: "https://www.theregister.com/ai-and-ml/2026/11/03/british-fintech-revolut-slashes-ai-coding-costs-10x-by-cutting-out-claude-and-going-self-hosted/5307345", source: "The Register", type: "article", category: "software", addedAt: "2026-12-02" },
  { title: "Working with academic communities to build scientific understanding", url: "https://openai.com/index/building-scientific-understanding-with-academic-communities/", source: "OpenAI", type: "article", category: "ai-ml", addedAt: "2026-12-02" },
  { title: "nanolize Code with Agents", url: "https://nvlabs.github.io/nanolize/", source: "NVlabs", type: "tool", category: "ai-ml", addedAt: "2026-12-08" },
  { title: "Evaluating Open-Weight E-Commerce Agents with Environment-Grounded Verification", url: "https://arxiv.org/abs/2609.16093", source: "Nimit Shah and Haitz Sáez de Ocáriz Borde, arXiv", type: "paper", category: "ai-ml", addedAt: "2026-12-08" },
  { title: "Careless Whisper: Exploiting Silent Delivery Receipts to Monitor Users on Mobile Instant Messengers", url: "https://arxiv.org/abs/2411.11194", source: "Gabriel K. Gegenhuber et al., arXiv", type: "paper", category: "software", addedAt: "2026-12-08" },
  { title: "Device Activity Tracker", url: "https://github.com/gommzystudio/device-activity-tracker", source: "gommzystudio on GitHub", type: "tool", category: "software", addedAt: "2026-12-08" },
  { title: "Casual Exo2Ego: From Third-Person Recordings to First-Person Videos", url: "https://huggingface.co/papers/2612.16424", source: "Meng-Li Shih et al., Hugging Face Papers", type: "paper", category: "ai-ml", addedAt: "2026-12-13" },
  { title: "tiny-gpu: a minimal GPU design in Verilog to learn how GPUs work from the ground up", url: "https://github.com/adam-maj/tiny-gpu", source: "adam-maj on GitHub", type: "tool", category: "software", addedAt: "2026-12-13" },
  { title: "What It Actually Takes to Build on the Second Frontier of Intelligence", url: "https://www.langchain.com/blog/second-frontier-of-intelligence", source: "LangChain Blog", type: "article", category: "ai-ml", addedAt: "2026-12-13" },
  { title: "Love and ambition", url: "https://www.bykahlil.com/writing/love-and-ambition", source: "Kahlil Lalji", type: "essay", category: "society", addedAt: "2026-12-26" },
  { title: "Fire-Flyer File System (3FS): a high-performance distributed file system for AI training and inference", url: "https://github.com/deepseek-ai/3FS", source: "deepseek-ai on GitHub", type: "tool", category: "software", addedAt: "2026-12-26" },
  { title: "Building through the exponential: John Zhu’s 2026 reflections", url: "https://www.optiver.com/in-exchange/john-zhu-ai-reflections-2026/", source: "John Zhu, Optiver", type: "article", category: "ai-ml", addedAt: "2026-12-31" },
];

export const bookshelfEntries: BookshelfEntry[] = [...entries].sort((a, b) => b.addedAt.localeCompare(a.addedAt));

/** The author's highlights, newest first: the homepage shelf. Empty until some entries are marked `highlight: true`. */
export const bookshelfHighlights: BookshelfEntry[] = bookshelfEntries.filter(entry => entry.highlight);

/** Categories that have at least one entry, in the fixed `bookshelfCategories` order. */
export function bookshelfCategoriesIn(list: BookshelfEntry[]): BookshelfCategory[] {
  const present = new Set(list.map(entry => entry.category));
  return bookshelfCategories.filter(category => present.has(category));
}
