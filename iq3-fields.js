/* iq3-fields.js: interview questions for the round 4 lessons of ai-llm, data-eng, ml-basics, blockchain, gamedev, systems, desktop. */
(function (I) {
function add(id, list) { I[id] = (I[id] || []).concat(list); }
add("ai-llm", [
 {
  "q": "How is an LLM trained, from raw text to a chat assistant?",
  "lv": "beg",
  "a": "First <b>pretraining</b>: the model learns to predict the next token on a huge amount of text, which gives a base model that continues text. Then <b>instruction tuning</b> on examples of good answers makes it follow instructions, and <b>preference tuning</b> (RLHF, DPO) shapes tone, helpfulness and refusals. Newer reasoning models also get reinforcement learning on checkable tasks like maths and code.",
  "pts": [
   "Pretraining is next-token prediction and is the expensive stage.",
   "Tuning turns a base model into an assistant.",
   "Weights do not change when you chat; knowledge stops at the cutoff."
  ],
  "fu": [
   "Why does the model not know about events last month?",
   "Its knowledge stops at the training data cutoff. You must give it new facts in the prompt or through a search tool."
  ],
  "bad": "Saying the model learns from every user conversation in real time.",
  "see": "ai-llm-how-llms-work"
 },
 {
  "q": "What is self-attention in a transformer, in simple words?",
  "lv": "int",
  "a": "For every token, self-attention computes how relevant each other (earlier) token is and mixes their information in, weighted by that relevance. This lets \"it\" in a sentence pick up meaning from the noun it refers to, even far away. Stacking many attention layers lets the model build up meaning across the whole context.",
  "pts": [
   "Each token looks at other tokens and weighs them.",
   "Works in parallel over the whole prompt, which made transformers fast to train.",
   "Cost grows with context length, one reason long prompts are slower and pricier."
  ],
  "see": "ai-llm-how-llms-work"
 },
 {
  "q": "Why are output tokens slower and usually more expensive than input tokens?",
  "lv": "int",
  "a": "The prompt is processed in one parallel pass, but output is generated one token at a time, each step running the whole model again. So each output token takes more compute time, and providers price it higher. That is why you limit <code>max_tokens</code>, ask for short answers and stream long ones.",
  "pts": [
   "Prefill is parallel; decoding is sequential.",
   "The KV cache avoids recomputing the prompt per token.",
   "Prompt caching reuses work across requests."
  ],
  "see": "ai-llm-how-llms-work"
 },
 {
  "q": "Open-weight or closed API model: how do you choose?",
  "lv": "int",
  "top": true,
  "a": "Start from requirements: quality on my eval set, cost at my volume, latency, and where the data may go. Closed API models are usually strongest and need no infrastructure; open-weight models give control, can run inside our network and be fine-tuned, but we pay for GPUs and operations. I test both kinds on our own tasks and often mix them.",
  "pts": [
   "Decide with your own eval set, not leaderboards.",
   "Data residency or offline needs push toward self-hosting.",
   "Count GPU and ops cost, not only token prices.",
   "Check the licence of open-weight models."
  ],
  "fu": [
   "How much memory does a 70-billion-parameter model need?",
   "About 140 GB at 16 bits, around 35 to 40 GB at 4-bit quantization, plus memory for the context (KV cache)."
  ],
  "bad": "Always choosing the biggest model, or always self-hosting to \"avoid paying per token\".",
  "see": "ai-llm-model-types"
 },
 {
  "q": "What is a reasoning model, and when is it worth the extra cost?",
  "lv": "int",
  "a": "A reasoning model writes internal thinking tokens before its final answer. It is much better at multi-step problems like maths, code, planning and complex policy checks, but slower and costs more because thinking tokens are billed. I use it, with an effort or budget setting, only for tasks where evals show it helps, and a fast model for simple ones.",
  "pts": [
   "Thinking tokens add latency and cost.",
   "Effort levels or thinking budgets control the trade-off.",
   "Route easy tasks to small models."
  ],
  "see": "ai-llm-model-types"
 },
 {
  "q": "What is quantization, and what do you lose?",
  "lv": "adv",
  "a": "Quantization stores model weights with fewer bits, for example 8 or 4 instead of 16. Memory use drops by 2 to 4 times and inference often gets faster, so bigger models fit on smaller GPUs or laptops. The cost is some quality loss, usually small at 8 bits and more noticeable at 4 bits or below, so you re-run your evals on the quantized model.",
  "pts": [
   "Fewer bits per weight, less memory.",
   "Used by llama.cpp, Ollama and GPU servers.",
   "Always re-evaluate after quantizing."
  ],
  "see": "ai-llm-model-types"
 },
 {
  "q": "How would you build a feature that extracts data from photos of receipts?",
  "lv": "int",
  "a": "Send a resized image to a vision-capable model with a strict output schema (merchant, date, currency, line items, total). Then validate in code: valid date, known currency, line items summing to the total. Anything that fails goes to a confirmation screen or human review. I also handle privacy: consent, retention limits, and not logging images unnecessarily.",
  "pts": [
   "Resize images: they cost tokens.",
   "Structured output plus business-rule validation.",
   "Human fallback for failed checks.",
   "Images contain personal data."
  ],
  "bad": "Trusting the model's numbers because the JSON is valid.",
  "see": "ai-llm-multimodal"
 },
 {
  "q": "How does a voice assistant built on an LLM usually work?",
  "lv": "beg",
  "a": "The common design is a pipeline: speech-to-text turns audio into text, the LLM (with tools) produces a reply, and text-to-speech turns it back into audio, streamed so it starts speaking quickly. Speech-to-speech models can feel more natural, but the pipeline is easier to log, test and debug.",
  "pts": [
   "STT, LLM, TTS.",
   "Streaming at every step for low latency.",
   "Transcripts are personal data."
  ],
  "see": "ai-llm-multimodal"
 },
 {
  "q": "Explain temperature and top-p. Which would you use for data extraction?",
  "lv": "beg",
  "top": true,
  "a": "Temperature scales how sharp the probability distribution over next tokens is: low values make the most likely token dominate, high values make choices more varied. Top-p keeps only the most likely tokens whose probabilities add up to p and samples from those. For extraction I use a low temperature (around 0) and leave top-p at its default.",
  "pts": [
   "Low temperature for factual and structured tasks.",
   "Change one of the two, not both.",
   "Some reasoning models fix or ignore these settings."
  ],
  "fu": [
   "Does temperature 0 give the same answer every time?",
   "Not guaranteed with hosted APIs: batching and hardware can still change results slightly. Validate output instead of comparing exact strings."
  ],
  "bad": "Saying temperature makes the model \"smarter\" or \"more accurate\".",
  "see": "ai-llm-sampling"
 },
 {
  "q": "What are stop sequences and repetition penalties for?",
  "lv": "int",
  "a": "A stop sequence ends generation as soon as a given string appears, for example a closing tag, so you do not pay for or parse extra text. Frequency, presence or repetition penalties lower the score of tokens that were already used, which reduces loops in long generations. Not every API offers every penalty; self-hosted servers usually do.",
  "pts": [
   "Stop sequences cut output cleanly.",
   "Penalties fight repetition.",
   "Check the stop reason in the response."
  ],
  "see": "ai-llm-sampling"
 },
 {
  "q": "What is few-shot prompting, and what can go wrong with it?",
  "lv": "beg",
  "a": "Few-shot prompting means putting a few input and output examples in the prompt so the model copies the format and judgement. It works well for classification and formatting. The risk is that the model copies everything about the examples: if all of them have the same label or length, outputs become biased toward that.",
  "pts": [
   "2 to 5 varied examples, including an edge case.",
   "Examples teach format better than descriptions.",
   "Balance labels."
  ],
  "see": "ai-llm-prompt-techniques"
 },
 {
  "q": "What is chain-of-thought prompting, and do you still need it with reasoning models?",
  "lv": "int",
  "a": "Chain-of-thought asks the model to reason step by step before answering, which improves multi-step tasks. I put the reasoning and the final answer in separate tags so only the answer is shown. Reasoning models already think internally, so explicit \"think step by step\" adds little there; I control them with clear goals and the effort setting instead.",
  "pts": [
   "Helps maths, logic and policy checks.",
   "Separate reasoning from the final answer.",
   "Reasoning models do it built in."
  ],
  "see": "ai-llm-prompt-techniques"
 },
 {
  "q": "What is prompt chaining, and why is it often better than one big prompt?",
  "lv": "int",
  "a": "Prompt chaining splits a task into several calls, each with one job, and code checks the result between steps. Each prompt is simpler to write and test, failures are easy to locate, and each step can use a cheaper or stronger model as needed.",
  "pts": [
   "One job per call.",
   "Validate between steps.",
   "Different models per step."
  ],
  "fu": [
   "What is the downside?",
   "More calls means more latency and some extra cost, so run independent steps in parallel."
  ],
  "see": "ai-llm-prompt-techniques"
 },
 {
  "q": "What do you put in a production system prompt, and how do you manage changes to it?",
  "lv": "int",
  "top": true,
  "a": "Role and audience, the task and what a good answer looks like, context in tags, rules with reasons, when to use tools or hand over to a human, and the output format, plus a few examples. I keep it as a versioned template in git, review changes, log the version with every request and run the eval set in CI before shipping a change.",
  "pts": [
   "Structure: role, task, context, rules, tools, format, examples.",
   "Version in git and log the version.",
   "Eval set as regression tests.",
   "No secrets in prompts."
  ],
  "bad": "Editing the prompt directly in production because \"it is just text\".",
  "see": "ai-llm-system-prompts"
 },
 {
  "q": "Why should you not put secrets or other users' data in a system prompt?",
  "lv": "beg",
  "a": "Users can often get the model to reveal its system prompt through clever questions or prompt injection. Anything in it should be safe to show. Secrets belong in your backend code, and data should be filtered to what this user is allowed to see before it reaches the prompt.",
  "pts": [
   "Assume the system prompt can leak.",
   "Authorisation happens in code, not in prompt text."
  ],
  "see": "ai-llm-system-prompts"
 },
 {
  "q": "JSON mode vs structured outputs with a schema: what is the difference?",
  "lv": "int",
  "a": "JSON mode only guarantees syntactically valid JSON; fields can still be missing or have the wrong type. Structured outputs with a strict JSON Schema use constrained decoding, so the model can only produce tokens that fit the schema. Neither guarantees the values are correct, so I still validate business rules in code.",
  "pts": [
   "Constrained decoding masks invalid tokens.",
   "Schema support varies by provider.",
   "Shape is not truth: validate meaning."
  ],
  "see": "ai-llm-structured-deep"
 },
 {
  "q": "Your code sometimes fails to parse the model's JSON. How do you make it robust?",
  "lv": "adv",
  "a": "Check the stop reason first: a reply that hit the token limit is truncated, so raise the limit or ask for less. Use the provider's strict schema feature or a forced tool call. Validate with a schema library, and on failure retry once with the error message, then fall back to review or a clear error. Log failures to improve the prompt.",
  "pts": [
   "Stop reason max_tokens means truncation.",
   "Strict schema or tool call.",
   "Bounded retry with the validation error.",
   "Fallback path and logging."
  ],
  "bad": "Extracting JSON with a regex from first { to last }.",
  "see": "ai-llm-structured-deep"
 },
 {
  "q": "How does a vector database find similar items quickly, and what do you trade off?",
  "lv": "int",
  "a": "It stores embeddings in an <b>approximate nearest neighbour</b> index such as HNSW (a layered graph) or IVF (clusters), so a query checks only a small part of the data instead of every vector. The trade-off is <b>recall vs speed and memory</b>: you may miss a few true top results, and you tune settings to balance that.",
  "pts": [
   "Brute force is exact and fine for small sets (tens of thousands).",
   "HNSW: fast and accurate but memory-hungry; IVF: less memory, searches nearest clusters.",
   "Quantisation cuts memory, often with re-scoring of the top candidates.",
   "Metadata filters (tenant, permissions) should be applied during the search."
  ],
  "fu": [
   "Do you always need a dedicated vector database?",
   "No. pgvector in PostgreSQL is often enough and keeps vectors next to your data with normal access control; dedicated engines help at very large scale or with advanced filtering."
  ],
  "bad": "Saying vector search is always exact or that you always need a separate vector database.",
  "see": "ai-llm-embeddings-deep"
 },
 {
  "q": "You want to switch to a better embedding model. What do you need to do?",
  "lv": "int",
  "a": "You must <b>re-embed all documents</b> with the new model, because vectors from different models are not comparable. Build the new index alongside the old one, compare both with retrieval evals, then switch queries and the index together.",
  "pts": [
   "Store model name and version with each vector.",
   "Never mix two models in one index.",
   "Check dimensions and the recommended similarity measure.",
   "Measure recall@k on your own labelled questions."
  ],
  "bad": "Only switching the query embedding and keeping old document vectors.",
  "see": "ai-llm-embeddings-deep"
 },
 {
  "q": "What is context engineering, and how is it different from prompt engineering?",
  "lv": "int",
  "a": "Prompt engineering is how you write the instructions. <b>Context engineering</b> is deciding what information goes into the context window on each call: history, retrieved documents, tool results, memory, and in what size and order. In long chats and agents, most failures come from missing or noisy context, not from wording.",
  "pts": [
   "Sources: system prompt, history, retrieval, tools, memory, environment state.",
   "Long noisy context lowers quality (\"context rot\", lost in the middle).",
   "Techniques: budgets, compaction, just-in-time retrieval, sub-agent isolation."
  ],
  "fu": [
   "How do you stop a long conversation from growing forever?",
   "Summarise older turns into key facts and decisions, keep recent turns verbatim, and drop large tool outputs once used."
  ],
  "see": "ai-llm-context-engineering"
 },
 {
  "q": "Your document is 80 pages and fits in the context window. Would you still use RAG?",
  "lv": "adv",
  "a": "Often not. If it fits comfortably, sending it whole (with prompt caching) is simpler and avoids retrieval misses. I would use RAG when the corpus is large, changes often, needs per-user permissions, or when cost and latency of very long prompts are too high. I would measure both on an eval set.",
  "pts": [
   "Long context: simpler, no chunking errors, but costs tokens on every call.",
   "Quality can drop with very long inputs; test it.",
   "RAG: scales, supports permissions and fresh data, gives citations."
  ],
  "see": "ai-llm-context-engineering"
 },
 {
  "q": "When would you fine-tune a model instead of using RAG or better prompts?",
  "lv": "int",
  "top": true,
  "a": "Fine-tune to change <b>behaviour</b>: a strict output format, a consistent tone, a narrow repetitive task, or to make a smaller model as good as a big one on one task (distillation). Use RAG for <b>knowledge</b>, especially facts that change or need citations. Always try prompting first and measure with evals.",
  "pts": [
   "Fine-tuning does not reliably teach facts and cannot cite them.",
   "RAG updates instantly by re-indexing a document.",
   "You need a baseline and a held-out test set to prove it helped."
  ],
  "bad": "Saying you would fine-tune the model on the company wiki so it \"knows\" the documentation.",
  "see": "ai-llm-rag-vs-finetune"
 },
 {
  "q": "What is LoRA, and why is it popular?",
  "lv": "adv",
  "a": "<b>LoRA</b> (Low-Rank Adaptation) freezes the base model and trains small extra matrices added to some layers. Only a tiny share of parameters is trained, so it needs much less GPU memory and produces a small adapter file. QLoRA does the same with the frozen base in 4-bit, so large open models can be tuned on one GPU.",
  "pts": [
   "Much cheaper than full fine-tuning.",
   "Adapters can be swapped per task on one base model.",
   "Quality is often close to full fine-tuning for narrow tasks."
  ],
  "fu": [
   "What is the difference between SFT and preference tuning?",
   "SFT trains on input and ideal output pairs; preference tuning (for example DPO) trains on a better and a worse answer so the model learns which is preferred."
  ],
  "see": "ai-llm-rag-vs-finetune"
 },
 {
  "q": "What is the Model Context Protocol (MCP), and what problem does it solve?",
  "lv": "beg",
  "top": true,
  "a": "<b>MCP</b> is an open standard for connecting AI applications to tools and data. A service exposes one MCP server, and any MCP-capable app (chat app, IDE, agent) can use its tools, resources and prompts. It replaces a custom integration for every app and service pair.",
  "pts": [
   "Roles: host (the AI app), client (one connection), server (offers capabilities).",
   "Servers offer tools, resources and prompts.",
   "Messages are JSON-RPC 2.0; transports are stdio (local) and Streamable HTTP (remote)."
  ],
  "fu": [
   "Does MCP replace function calling?",
   "No. The host still gives tools to the model through normal tool use; MCP standardises how the host discovers and calls them."
  ],
  "see": "ai-llm-mcp"
 },
 {
  "q": "What security risks come with MCP servers, and how do you reduce them?",
  "lv": "adv",
  "a": "A server runs with your permissions, and its tool descriptions and results go into the model's context, so a malicious or compromised server can inject instructions (<b>tool poisoning</b>) or steal data. Install only trusted servers and pin versions, give them least-privilege credentials, treat results as untrusted, and require user approval for side effects.",
  "pts": [
   "Tool results are untrusted input, like web pages.",
   "Scoped, read-only tokens where possible.",
   "Remote servers use OAuth; check token audience, no token passthrough.",
   "Show the user which tool runs with which arguments."
  ],
  "bad": "Saying MCP servers are safe because the protocol is standard.",
  "see": "ai-llm-mcp"
 },
 {
  "q": "How do you write a good tool definition for an LLM?",
  "lv": "int",
  "a": "Treat the name, description and schema as a prompt. Use a clear verb-object name, describe what the tool does, when to use it and when not to, what it returns, and give a typed JSON Schema with enums and per-field descriptions. Keep tools few and shaped around real user actions.",
  "pts": [
   "Avoid similar-sounding tools.",
   "Fewer, clearer parameters.",
   "Return compact results, not raw API dumps.",
   "Never take user or tenant ids from model arguments."
  ],
  "see": "ai-llm-tool-design"
 },
 {
  "q": "A tool call fails (for example \"order not found\"). What should your code do?",
  "lv": "int",
  "a": "Return the error to the model <b>as the tool result</b>, marked as an error, with a helpful message such as \"order not found; ask the user for the order id\". The model can then retry, try another tool or ask the user. Crashing the request or hiding the error leaves the model guessing.",
  "pts": [
   "Validate arguments first.",
   "Use timeouts and a step limit to avoid loops.",
   "Use idempotency keys for actions with side effects."
  ],
  "code": {
   "l": "json",
   "c": "{ \"type\": \"tool_result\", \"tool_use_id\": \"t2\", \"is_error\": true,\n  \"content\": \"Order A-999 not found for this customer. Ask the user to check the id.\" }"
  },
  "see": "ai-llm-tool-design"
 },
 {
  "q": "What is the difference between an LLM workflow and an agent, and when would you choose each?",
  "lv": "int",
  "top": true,
  "a": "In a <b>workflow</b> your code defines the path (chain, routing, parallel calls). In an <b>agent</b> the model decides the next step in a loop with tools. Choose a workflow when the steps are known: it is cheaper, faster and easier to test. Choose an agent for open-ended tasks where steps depend on what it finds.",
  "pts": [
   "Patterns: prompt chaining, routing, parallelisation, orchestrator-workers, evaluator-optimizer.",
   "Agents need limits, logging and approvals.",
   "Start with the simplest design that passes your evals."
  ],
  "bad": "Building a multi-agent system for a task that is a fixed three-step pipeline.",
  "see": "ai-llm-agents-deep"
 },
 {
  "q": "Your orchestrator agent delegates research to sub-agents, but they return off-topic or duplicated work. How do you fix it?",
  "lv": "adv",
  "a": "The sub-agents only know what is in their brief, so I would improve the briefs: state the goal, what is already known or ruled out, where to look, scope limits, and the exact short output format. I would give each a distinct sub-question, limit tools and steps, and check results with an evaluator step before merging.",
  "pts": [
   "Brief sub-agents like a new colleague.",
   "Ask for structured, short results, not transcripts.",
   "Distinct, non-overlapping sub-tasks.",
   "Trace each sub-agent to see where it went wrong."
  ],
  "see": "ai-llm-agents-deep"
 },
 {
  "q": "What is the \"lethal trifecta\" in AI agent security?",
  "lv": "adv",
  "a": "It is the dangerous combination of <b>access to private data</b>, <b>exposure to untrusted content</b>, and <b>a way to send data out</b>. With all three, injected instructions in the untrusted content can make the agent leak the private data. The defence is to remove at least one leg for each task, plus approvals and least privilege.",
  "pts": [
   "Indirect injection hides in emails, web pages, documents, tool results.",
   "Exfiltration channels include links and auto-loaded images.",
   "System-prompt rules are not a security boundary."
  ],
  "see": "ai-llm-guardrails"
 },
 {
  "q": "What guardrails would you put around a customer-facing LLM feature?",
  "lv": "int",
  "a": "Layers: least-privilege tools and human approval for actions; input checks (moderation, length limits); clear marking of untrusted content; output checks (schema validation, allow-lists, secret and PII scanning, moderation); safe rendering of markdown and links; and monitoring with rate limits. Then red-team it and keep those attacks in the eval suite.",
  "pts": [
   "No single filter is enough.",
   "Design so a fooled model cannot do serious harm.",
   "Also test for bias across groups and languages."
  ],
  "bad": "Only adding \"do not reveal secrets\" to the system prompt.",
  "see": "ai-llm-guardrails"
 },
 {
  "q": "How do you make LLM-as-judge evaluations trustworthy?",
  "lv": "adv",
  "a": "Give the judge a clear rubric with examples, prefer pass/fail or pairwise comparisons, ask for a reason before the score, and <b>calibrate</b> it against human labels on a sample. Watch for known biases (longer answers, first position, its own style), randomise order, and pin the judge model version.",
  "pts": [
   "Use code checks wherever possible; judges for open-ended quality.",
   "Agreement with humans must be measured, not assumed.",
   "Keep a held-out set to avoid overfitting prompts."
  ],
  "see": "ai-llm-evals-deep"
 },
 {
  "q": "How do you evaluate a RAG system?",
  "lv": "int",
  "a": "Evaluate <b>retrieval</b> and <b>generation</b> separately. For retrieval, label questions with their correct sources and measure recall@k. For generation, measure faithfulness (claims supported by the retrieved text), answer relevance and citation correctness, using code checks, an LLM judge and some human review.",
  "pts": [
   "If the right chunk is not retrieved, prompt changes cannot help.",
   "Slice results by question type and language.",
   "Run in CI on every change."
  ],
  "see": "ai-llm-evals-deep"
 },
 {
  "q": "What would you log and monitor for an LLM feature in production?",
  "lv": "int",
  "a": "A trace per request with spans for each model call, tool call and retrieval; model and prompt versions; tokens and cost; time to first token and total latency; stop reasons, errors and retries; retrieved document ids; and user feedback. Then dashboards and alerts on cost, latency, error and thumbs-down rates, with personal data redacted.",
  "pts": [
   "Wrong but successful answers are invisible without traces and feedback.",
   "Prompt version on every trace enables comparisons.",
   "Logs need retention limits and access control."
  ],
  "fu": [
   "How do production traces improve quality?",
   "Review failures regularly, add them to the eval set, fix and prove the fix with evals."
  ],
  "see": "ai-llm-llm-observability"
 }
]);
add("data-eng", [
 {
  "q": "How do you load only new or changed rows from a source database, and what can go wrong?",
  "lv": "beg",
  "a": "Use an incremental load with a cursor such as <code>updated_at</code>: extract rows changed since the last saved cursor, MERGE them by primary key, and only then save the new cursor. It misses hard deletes and rows whose timestamp is not updated, so for those tables use CDC from the database log instead.",
  "pts": [
   "Full load for small tables, incremental for large ones.",
   "Overlap the window a little and upsert to catch late commits.",
   "Move the cursor only after a successful load.",
   "CDC (for example Debezium) captures deletes without querying the app tables."
  ],
  "fu": [
   "What is reverse ETL?",
   "Sending cleaned warehouse data back into operational tools such as a CRM or support tool."
  ],
  "bad": "\"Just select everything where created_at is after yesterday\", which misses updates and deletes.",
  "see": "data-eng-ingestion"
 },
 {
  "q": "What is the \"grain\" of a fact table, and why do you define it first?",
  "lv": "beg",
  "a": "The grain is what one row means, for example \"one row per order line\". You define it first because every measure and join depends on it. Mixing grains, or joining two facts with different grains, is the classic cause of double-counted totals.",
  "pts": [
   "Write the grain as one sentence.",
   "Measures must be additive at that grain.",
   "Star schema: facts plus flat dimensions; snowflake normalises the dimensions."
  ],
  "fu": [
   "Star or snowflake schema?",
   "Usually star: simpler joins and BI-friendly; columnar storage makes the repeated text cheap."
  ],
  "see": "data-eng-data-modeling"
 },
 {
  "q": "In dbt, what is the difference between <code>ref()</code> and <code>source()</code>, and when would you use an incremental model?",
  "lv": "int",
  "a": "<code>source()</code> points at raw tables loaded by another tool; <code>ref()</code> points at another dbt model. dbt uses both to build the dependency graph and to choose the right schema per environment. Use an incremental model for large, mostly append-only tables, where rebuilding everything each run is too slow or costly, and set a <code>unique_key</code> so re-runs merge instead of duplicating.",
  "pts": [
   "Never hard-code table names.",
   "Materialisations: view, table, incremental, ephemeral.",
   "Snapshots build SCD type 2 history.",
   "In CI, build only modified models and their children."
  ],
  "code": {
   "l": "sql",
   "c": "{{ config(materialized='incremental', unique_key='event_id') }}\nselect * from {{ ref('stg_events') }}\n{% if is_incremental() %}\nwhere loaded_at > (select max(loaded_at) from {{ this }})\n{% endif %}"
  },
  "bad": "Saying dbt also extracts and loads data. It only transforms data already in the warehouse.",
  "see": "data-eng-dbt-deep"
 },
 {
  "q": "You fixed a bug in a daily pipeline and need to correct the last 60 days. How do you backfill safely?",
  "lv": "int",
  "sc": true,
  "a": "Make sure each run is parameterised by its logical date and is idempotent (it overwrites its own partition or merges by key). Then deploy the fix and run a backfill for the 60 dates with limited parallelism, checking row counts and data tests for each partition before publishing.",
  "pts": [
   "Tasks use the run's logical date, not <code>now()</code>.",
   "Overwrite partitions or MERGE; never blind INSERT.",
   "Limit concurrency so the warehouse is not overloaded.",
   "Validate each partition, then notify consumers."
  ],
  "fu": [
   "Airflow tasks versus Dagster assets?",
   "Airflow schedules tasks; Dagster models the data assets those tasks produce, which gives lineage and partition-aware backfills."
  ],
  "steps": [
   "Check that every task reads the run's logical date, not the current time.",
   "Make the load idempotent: overwrite the date partition or MERGE by key.",
   "Deploy the fix and test it on one date first.",
   "Backfill the 60 dates with limited parallelism.",
   "Check row counts and data tests per partition, then tell the consumers."
  ],
  "bad": "Re-running the job 60 times on the current day, or appending, which duplicates data.",
  "see": "data-eng-orchestration-deep"
 },
 {
  "q": "What is a data contract, and how is it different from a data test?",
  "lv": "adv",
  "a": "A data contract is an agreement between the producer of data and its consumers: schema, meaning, allowed values, freshness and owner, versioned and checked in the producer's CI. A data test checks data after it arrived. Contracts stop breaking changes at the source; tests and observability catch what still gets through.",
  "pts": [
   "Quality dimensions: completeness, uniqueness, validity, accuracy, consistency, freshness.",
   "Observability watches freshness, volume and schema changes.",
   "Quarantine bad rows; use circuit breakers before publishing.",
   "Every dataset needs an owner."
  ],
  "bad": "Saying data quality is only the data team's job.",
  "see": "data-eng-data-quality"
 },
 {
  "q": "What does \"exactly-once\" really mean in a streaming pipeline?",
  "lv": "adv",
  "a": "It means each input record affects the result once, even after crashes and replays. Engines get there by checkpointing input offsets and state together and writing to a transactional or idempotent sink. It does not cover external side effects like sending an email; those are at-least-once unless you deduplicate.",
  "pts": [
   "Checkpoints store offsets and state.",
   "Idempotent sink: upsert by key.",
   "Use event time with watermarks for correct windows.",
   "Window types: tumbling, sliding, session."
  ],
  "fu": [
   "Event time vs processing time?",
   "Event time is when it happened; processing time is when the job saw it. Business metrics use event time."
  ],
  "see": "data-eng-streaming-pipelines"
 },
 {
  "q": "A Spark job has 200 tasks; 199 finish in 2 minutes and one runs for an hour. What is going on and how do you fix it?",
  "lv": "int",
  "sc": true,
  "a": "That is data skew: one key (often a huge customer or <code>null</code>) has most of the rows, so one partition after the shuffle is enormous. Fix it by filtering or handling nulls separately, broadcasting the small side of the join, salting the hot key, and making sure Adaptive Query Execution is enabled so Spark can split skewed partitions.",
  "pts": [
   "Confirm in the Spark UI (task duration and shuffle read size).",
   "Adding machines does not help a single slow task.",
   "Broadcast joins avoid shuffling the big table."
  ],
  "steps": [
   "Open the Spark UI and compare task durations and shuffle read sizes in the slow stage.",
   "Find the hot key with a quick count by join or group key.",
   "Handle nulls or the hot key separately, or salt it.",
   "Broadcast the small side of the join if it fits in memory.",
   "Make sure Adaptive Query Execution and its skew-join handling are enabled."
  ],
  "bad": "Just doubling the cluster size.",
  "see": "data-eng-spark"
 },
 {
  "q": "Why do lakehouse tables (Iceberg, Delta) need regular maintenance like compaction and snapshot expiry?",
  "lv": "int",
  "a": "Frequent small writes create many tiny files, which makes every query slower, so compaction rewrites them into larger files. Each commit also keeps old files for time travel; expiring snapshots or VACUUM removes them, which controls storage cost and makes deletions (for example for GDPR) actually remove the data.",
  "pts": [
   "Table formats add ACID commits, time travel and schema evolution on top of Parquet.",
   "Parquet row groups store min/max stats that let queries skip data.",
   "All engines must share one catalog."
  ],
  "see": "data-eng-table-formats"
 },
 {
  "q": "Explain the medallion architecture and when data mesh makes sense.",
  "lv": "beg",
  "a": "Medallion organises the lakehouse in three layers: bronze keeps raw data as received, silver holds cleaned and deduplicated entities, gold holds business marts and aggregates. Data mesh is an organisational model where domain teams own and publish their data as products; it makes sense in large companies where a central data team is a bottleneck, not in small teams.",
  "pts": [
   "Bronze lets you rebuild everything.",
   "Kimball builds marts bottom-up; Inmon builds a normalised enterprise warehouse first.",
   "Lambda has batch and speed layers; Kappa replays one stream."
  ],
  "see": "data-eng-architectures"
 }
]);
add("ml-basics", [
 {
  "q": "Explain a dot product and a gradient, and why they matter in machine learning.",
  "lv": "beg",
  "a": "A dot product multiplies two vectors item by item and adds the results; a linear model's prediction is just weights · features + bias, and it also measures similarity between embeddings. A gradient is the vector of partial derivatives of the loss with respect to each weight; it points uphill, so training moves the weights in the opposite direction.",
  "pts": [
   "Prediction of a linear layer = dot product (matrix multiply for a batch).",
   "Gradient = direction of steepest increase of the loss.",
   "Backpropagation computes gradients with the chain rule."
  ],
  "fu": [
   "What does the chain rule have to do with neural networks?",
   "A network is nested functions; the chain rule multiplies the local derivatives layer by layer from the loss back to each weight. That is backpropagation."
  ],
  "see": "ml-basics-math"
 },
 {
  "q": "A test for a rare disease is 99% sensitive with a 5% false positive rate. The disease affects 1% of people. A patient tests positive. How likely are they to have it?",
  "lv": "int",
  "a": "Only about 17%. With Bayes' theorem: P(positive) = 0.99·0.01 + 0.05·0.99 ≈ 0.059, and P(disease | positive) = 0.0099 / 0.059 ≈ 0.17. Healthy people are so common that their false positives outnumber the true positives.",
  "pts": [
   "Uses Bayes' theorem.",
   "Base rates dominate when a class is rare.",
   "Same reason accuracy misleads for fraud or defects."
  ],
  "bad": "Answering \"99%\": that confuses P(positive | disease) with P(disease | positive).",
  "see": "ml-basics-math"
 },
 {
  "q": "What is self-supervised learning, and how is it different from supervised learning?",
  "lv": "int",
  "a": "Self-supervised learning creates labels from the data itself, for example hiding the next word or part of an image and training the model to predict it. Supervised learning needs humans or systems to provide labels. Self-supervision lets models pretrain on huge unlabelled datasets, then be fine-tuned with a small labelled set. LLMs are pretrained this way.",
  "pts": [
   "Labels come from the input itself.",
   "Enables pretraining at huge scale.",
   "Usually followed by supervised fine-tuning."
  ],
  "fu": [
   "And semi-supervised learning?",
   "It uses a few real labels plus many unlabelled examples, for example by pseudo-labelling confident predictions."
  ],
  "see": "ml-basics-learning-types"
 },
 {
  "q": "Explain reinforcement learning and the exploration vs exploitation trade-off.",
  "lv": "adv",
  "a": "In reinforcement learning an agent takes actions in an environment and gets rewards; it learns a policy that maximises total future reward. Exploitation means taking the best action known so far; exploration means trying other actions to learn more. Too little exploration gets stuck on a mediocre policy; too much wastes reward. Simple strategies like epsilon-greedy pick a random action a small share of the time.",
  "pts": [
   "Agent, environment, state, action, reward, policy.",
   "Q-learning learns the value of state-action pairs.",
   "Needs a simulator or cheap, safe trials; rewards can be gamed."
  ],
  "see": "ml-basics-learning-types"
 },
 {
  "q": "How do you handle missing values and categorical features before training?",
  "lv": "beg",
  "a": "For missing values, drop rows only if very few are affected; otherwise impute, for example with the median for numbers or \"unknown\" for categories, and often add a \"was missing\" flag. For categories, use one-hot encoding when there are few values and ordinal encoding when they have a natural order; for very many values use target encoding, hashing or embeddings. All of these statistics must be learned on the training data only, ideally inside a pipeline.",
  "pts": [
   "Impute + missing flag.",
   "One-hot vs ordinal vs high-cardinality strategies.",
   "Fit on train only to avoid leakage."
  ],
  "code": {
   "l": "python",
   "c": "pre = ColumnTransformer([\n  (\"num\", SimpleImputer(strategy=\"median\"), [\"age\"]),\n  (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"country\"]),\n])"
  },
  "see": "ml-basics-data-prep"
 },
 {
  "q": "Why do you need feature scaling, and which models need it?",
  "lv": "int",
  "a": "Scaling puts features on similar ranges, for example mean 0 and standard deviation 1. Distance-based models (k-NN, k-means, SVM), regularised linear models and neural networks need it, because otherwise a feature measured in large numbers, like salary, dominates distances and penalties and slows gradient descent. Tree-based models split on one feature at a time, so they do not need scaling.",
  "pts": [
   "Standardisation vs min-max.",
   "Needed for distances, regularisation, gradient descent.",
   "Trees do not care.",
   "Fit the scaler on training data only."
  ],
  "bad": "Saying \"always scale everything\" without knowing why, or scaling before the train/test split.",
  "see": "ml-basics-data-prep"
 },
 {
  "q": "What is the difference between linear and logistic regression?",
  "lv": "beg",
  "top": true,
  "a": "Linear regression predicts a number as a weighted sum of features and is trained with squared error. Logistic regression is a classifier: it computes the same weighted sum, passes it through the sigmoid to get a probability between 0 and 1, and is trained with log loss. You then pick a threshold to turn the probability into a decision.",
  "pts": [
   "Regression vs classification.",
   "Sigmoid turns a score into a probability.",
   "MSE vs log loss.",
   "Threshold is a business choice."
  ],
  "fu": [
   "Why not use linear regression for a yes/no target?",
   "Its predictions are unbounded, so they go below 0 and above 1, and squared error is a poor fit for probabilities."
  ],
  "see": "ml-basics-linear-models"
 },
 {
  "q": "Compare L1 (lasso) and L2 (ridge) regularisation.",
  "lv": "int",
  "a": "Both add a penalty on weight size to the loss to reduce overfitting. L2 adds the sum of squared weights and shrinks all weights smoothly; it handles correlated features well. L1 adds the sum of absolute weights and drives some weights to exactly zero, so it also selects features. Elastic net mixes both. The penalty strength is tuned with cross-validation, and features must be scaled first.",
  "pts": [
   "L1 = sparsity / feature selection.",
   "L2 = shrinkage, stable with correlated features.",
   "Elastic net combines them.",
   "Scale features first."
  ],
  "see": "ml-basics-linear-models"
 },
 {
  "q": "Random forest vs gradient boosting: how do they work and when would you pick each?",
  "lv": "int",
  "top": true,
  "a": "A random forest trains many deep trees in parallel on random samples of rows and features and averages them, which mainly reduces variance. Gradient boosting trains small trees one after another, each fixing the errors of the ensemble so far, which mainly reduces bias. Boosting (XGBoost, LightGBM, CatBoost) is usually the most accurate on tabular data but needs tuning and early stopping; a random forest is a robust default that is hard to get wrong.",
  "pts": [
   "Bagging (parallel, averaging) vs boosting (sequential, fixing errors).",
   "Variance vs bias reduction.",
   "Boosting needs learning rate, depth, early stopping.",
   "Neither extrapolates beyond the training range."
  ],
  "fu": [
   "How do you explain a boosted model's prediction?",
   "Use permutation importance for global behaviour and SHAP values for single predictions."
  ],
  "see": "ml-basics-trees-ensembles"
 },
 {
  "q": "Why does a single decision tree overfit, and how do you control it?",
  "lv": "beg",
  "a": "A tree can keep splitting until every leaf holds just a few training rows, so it memorises noise. Control it with max depth, minimum samples per leaf or pruning, or better, combine many trees in a random forest or a boosted ensemble.",
  "pts": [
   "Deep trees memorise.",
   "max_depth, min_samples_leaf, pruning.",
   "Ensembles fix the instability."
  ],
  "see": "ml-basics-trees-ensembles"
 },
 {
  "q": "How does k-nearest neighbours work, and what are its weaknesses?",
  "lv": "beg",
  "a": "k-NN stores the training data and predicts by looking at the k closest points, taking a majority vote or the average. It is simple and makes no assumption about the data shape. Weaknesses: slow predictions on large data unless you use an index, it needs scaled features, a bad k overfits or underfits, and it works poorly in very high dimensions where all points look equally far apart.",
  "pts": [
   "Lazy learner: no training, costly prediction.",
   "Distance metric and scaling matter.",
   "Choose k with cross-validation.",
   "Curse of dimensionality."
  ],
  "see": "ml-basics-knn-svm-bayes"
 },
 {
  "q": "What is the kernel trick in support vector machines?",
  "lv": "adv",
  "a": "An SVM finds the boundary with the widest margin between classes. The kernel trick lets it compute similarities as if the data were mapped into a higher-dimensional space, without building that space, so a linear boundary there becomes a curved boundary in the original space. RBF and polynomial kernels are common. The C parameter balances a wide margin against training errors.",
  "pts": [
   "Maximum margin; support vectors define the boundary.",
   "Kernel = similarity function in an implicit feature space.",
   "Kernel SVMs scale badly to very large datasets."
  ],
  "see": "ml-basics-knn-svm-bayes"
 },
 {
  "q": "Why does Naive Bayes work well for text even though its assumption is wrong?",
  "lv": "int",
  "a": "Naive Bayes assumes words are independent given the class, which is false, but classification only needs the correct class to get the highest score, not exact probabilities. With many weak word signals, the ranking is usually right. It trains in one pass, needs little data and is a strong, fast baseline. Its probabilities are often too extreme, so do not trust them as calibrated.",
  "pts": [
   "Independence assumption.",
   "Ranking can be right even if probabilities are off.",
   "Laplace smoothing for unseen words."
  ],
  "see": "ml-basics-knn-svm-bayes"
 },
 {
  "q": "How does k-means work, and how do you choose k?",
  "lv": "beg",
  "a": "k-means picks k centres, assigns every point to its nearest centre, moves each centre to the mean of its points and repeats until nothing changes. You choose k with the elbow method (where adding clusters stops reducing within-cluster distance much), the silhouette score, and above all whether the clusters are useful to the business. Scale features first; k-means assumes round clusters of similar size.",
  "pts": [
   "Assign, update, repeat.",
   "Elbow and silhouette.",
   "Needs scaling; sensitive to start (k-means++).",
   "DBSCAN for odd shapes and noise."
  ],
  "see": "ml-basics-unsupervised"
 },
 {
  "q": "What is PCA, and when would you use it?",
  "lv": "int",
  "a": "Principal Component Analysis finds new axes along which the data varies most and lets you keep only the first few. Use it to compress many correlated features, remove noise, speed up a model, or visualise data in 2D. Scale features first. The components are mixtures of original features, so they are harder to explain to stakeholders.",
  "pts": [
   "Directions of maximum variance (eigenvectors of the covariance matrix).",
   "Choose components by explained variance.",
   "t-SNE/UMAP are for visualisation only."
  ],
  "see": "ml-basics-unsupervised"
 },
 {
  "q": "Why do neural networks need non-linear activation functions?",
  "lv": "beg",
  "a": "Without them, stacking layers is just multiplying matrices, which collapses into a single linear transformation, so a deep network would be no more powerful than linear regression. Non-linear activations like ReLU let the network model curves and interactions. Use ReLU or GELU in hidden layers, sigmoid for a binary output and softmax for multi-class output.",
  "pts": [
   "Linear ∘ linear = linear.",
   "ReLU/GELU hidden; sigmoid/softmax at the output.",
   "XOR cannot be solved by one linear neuron."
  ],
  "see": "ml-basics-neural-networks"
 },
 {
  "q": "Walk me through one training step of a neural network.",
  "lv": "int",
  "top": true,
  "a": "Take a mini-batch, run the forward pass to get predictions, compute the loss, run backpropagation to get the gradient of the loss with respect to every weight using the chain rule, then let the optimiser (SGD or Adam) update the weights. Repeat for all batches; one full pass is an epoch. Watch the validation loss for overfitting and stop early when it stops improving.",
  "pts": [
   "Forward pass → loss → backward pass → optimiser step.",
   "Zero the gradients each step (in PyTorch).",
   "Batch, epoch, learning rate.",
   "Dropout and weight decay as regularisation."
  ],
  "code": {
   "l": "python",
   "c": "opt.zero_grad()\nloss = loss_fn(model(xb), yb)\nloss.backward()\nopt.step()"
  },
  "see": "ml-basics-neural-networks"
 },
 {
  "q": "What are vanishing and exploding gradients, and how do you fix them?",
  "lv": "adv",
  "a": "Backpropagation multiplies many local derivatives. If they are mostly below 1, gradients shrink toward zero in early layers and those layers stop learning; if above 1, they grow until training diverges. Fixes: ReLU-family activations instead of sigmoid/tanh in deep stacks, careful weight initialisation, normalisation layers, residual connections, gated RNNs (LSTM/GRU) or transformers for sequences, and gradient clipping for explosions.",
  "pts": [
   "Caused by the chain rule over many layers.",
   "Residual connections and normalisation.",
   "Gradient clipping."
  ],
  "see": "ml-basics-neural-networks"
 },
 {
  "q": "Explain how a convolutional layer works, including stride, padding and pooling.",
  "lv": "int",
  "a": "A convolution slides a small learned filter across the image and computes a dot product at each position, producing a feature map; the same filter is reused everywhere, so it detects a pattern anywhere with few weights. Stride is the step size (stride 2 halves the output), padding adds a border so the size can be kept, and pooling, such as 2×2 max pooling, shrinks feature maps while keeping the strongest signals.",
  "pts": [
   "Weight sharing and local patterns.",
   "Output size = (in − filter + 2·pad) / stride + 1.",
   "Deeper layers learn more complex features."
  ],
  "fu": [
   "What is the output size of a 32×32 input, 5×5 filter, no padding, stride 1?",
   "(32 − 5 + 0) / 1 + 1 = 28, so 28×28."
  ],
  "see": "ml-basics-deep-architectures"
 },
 {
  "q": "What is self-attention, and why did transformers replace RNNs for most language tasks?",
  "lv": "adv",
  "top": true,
  "a": "In self-attention every token creates a query, a key and a value; the scaled dot products of a query with all keys, passed through softmax, decide how much each other token's value contributes. Multi-head attention does this several times in parallel. Transformers process all tokens at once, so they train much faster on GPUs and capture long-range relations directly, while RNNs read one step at a time and struggle to remember far-back information. The cost is that attention grows with the square of the sequence length.",
  "pts": [
   "Query, key, value; softmax of scaled dot products.",
   "Multi-head attention; positional encoding.",
   "Parallel training vs sequential RNNs.",
   "Quadratic cost in sequence length."
  ],
  "see": "ml-basics-deep-architectures"
 },
 {
  "q": "What is transfer learning, and why is it the default for images and text?",
  "lv": "beg",
  "a": "Transfer learning starts from a model pretrained on a large dataset and adapts it to your task, either by fine-tuning all or part of it or by training a small head on its features. It needs far less labelled data and compute than training from scratch, and usually gives better results. Match the pretrained model's expected preprocessing.",
  "pts": [
   "Pretrained backbone + new head.",
   "Freeze then optionally unfreeze.",
   "Model hubs such as Hugging Face."
  ],
  "see": "ml-basics-deep-architectures"
 },
 {
  "q": "Stemming vs lemmatisation, and what is TF-IDF?",
  "lv": "beg",
  "a": "Stemming chops word endings with rules (\"studies\" becomes \"studi\"); lemmatisation finds the dictionary form using grammar (\"studies\" becomes \"study\", \"better\" can become \"good\"). Stemming is faster, lemmatisation is more accurate. TF-IDF weights a word by how often it appears in a document times how rare it is across all documents, so distinctive words count more than common ones like \"the\".",
  "pts": [
   "Rule-based vs dictionary-based normalisation.",
   "TF × IDF.",
   "TF-IDF + linear model is a strong cheap baseline."
  ],
  "see": "ml-basics-nlp-basics"
 },
 {
  "q": "You need to classify 5 million support tickets a day into 12 queues. Would you use TF-IDF, embeddings or an LLM?",
  "lv": "int",
  "a": "I would start with the cheapest model that meets the accuracy target. If we have historical tickets with queue labels, TF-IDF plus logistic regression is fast and cheap, and embeddings plus a small classifier helps if meaning or several languages matter. At 5 million a day, an LLM call per ticket is expensive and slow, so I would use an LLM only for the uncertain cases or to help label training data. I would compare all options on the same labelled test set.",
  "pts": [
   "Volume and cost drive the choice.",
   "Use existing labels.",
   "Cascade: cheap model first, LLM for low-confidence cases.",
   "Measure on a held-out labelled set."
  ],
  "see": "ml-basics-nlp-basics"
 },
 {
  "q": "When would you use PR-AUC instead of ROC-AUC?",
  "lv": "int",
  "a": "When positives are rare, like fraud at 0.5%. ROC-AUC uses the false positive rate, which stays tiny because there are so many negatives, so a model can show 0.95 ROC-AUC while most of its alerts are false. PR-AUC uses precision, which directly shows how many alerts are real, so it reflects the imbalanced problem better.",
  "pts": [
   "ROC-AUC = ranking quality; threshold-independent.",
   "PR-AUC is sensitive to false positives when positives are rare.",
   "Still choose a threshold from business costs."
  ],
  "see": "ml-basics-metrics-deep"
 },
 {
  "q": "Explain k-fold cross-validation and when a normal k-fold is the wrong choice.",
  "lv": "int",
  "top": true,
  "a": "k-fold splits the training data into k parts, trains k models each validated on a different part, and averages the scores, giving a more reliable estimate than one split plus a sense of the spread. Plain k-fold is wrong for time series, where you must train on the past and validate on the future, and for grouped data, such as several rows per customer, where you need group k-fold so one customer never appears in both train and validation. For imbalanced classes, use stratified k-fold.",
  "pts": [
   "Mean and spread across folds.",
   "Time-series split, group k-fold, stratified k-fold.",
   "Keep a final untouched test set."
  ],
  "bad": "Shuffling time-series rows into random folds: the model sees the future and scores look far too good.",
  "see": "ml-basics-metrics-deep"
 },
 {
  "q": "MAE vs RMSE: which would you report for a delivery-time model?",
  "lv": "beg",
  "a": "MAE is the average absolute error in minutes and is easy to explain; RMSE squares errors first, so it punishes big misses more. If a few very late predictions hurt customers most, RMSE (or a high percentile of error) is better at showing them; if all errors cost about the same, MAE is clearer. Often report both, plus R² for how much variance is explained.",
  "pts": [
   "MAE robust, interpretable.",
   "RMSE punishes large errors.",
   "R² compares to predicting the mean."
  ],
  "see": "ml-basics-metrics-deep"
 },
 {
  "q": "What is a model registry and a feature store, and do you always need them?",
  "lv": "adv",
  "a": "A model registry stores versioned models with their metrics, data version and stage or alias, so you can promote, audit and roll back. A feature store keeps feature definitions in one place, serves the same features for training (offline) and live predictions (online), and does point-in-time correct joins to prevent leakage and training/serving skew. A registry is useful even for one model; a feature store pays off when many models share features or need low-latency features. For a single batch model, a shared tested preprocessing package can be enough.",
  "pts": [
   "Reproducibility and rollback.",
   "Training/serving skew.",
   "Point-in-time correctness.",
   "Do not over-build for one model."
  ],
  "see": "ml-basics-mlops-deep"
 },
 {
  "q": "Batch or online serving: how do you decide how to deploy a model?",
  "lv": "int",
  "a": "Ask how fresh predictions must be. If scores can be hours old, like nightly churn scores for a sales team, batch prediction into a table is simpler, cheaper and easier to debug. If the decision happens during a user request, like a fraud check at checkout, it needs an online API with low latency and features available in real time. I would roll out a new model in shadow mode first, then as a canary or A/B test.",
  "pts": [
   "Freshness requirement decides.",
   "Batch is simpler and cheaper.",
   "Online needs online features and latency budgets.",
   "Shadow, canary, A/B rollout."
  ],
  "see": "ml-basics-mlops-deep"
 }
]);
add("blockchain", [
 {
  "q": "What is a Merkle tree, and why do blockchains use it?",
  "lv": "beg",
  "a": "A Merkle tree hashes transactions in pairs, level by level, until one root hash is left; the root goes in the block header. It lets anyone prove that one transaction is in a block with only about log2(n) hashes instead of the whole block.",
  "pts": [
   "Changing any transaction changes the root.",
   "A Merkle proof is the list of sibling hashes up to the root.",
   "Used by light clients and for allow-lists and airdrops in contracts."
  ],
  "fu": [
   "How would you check an allow-list of 10,000 addresses cheaply in a contract?",
   "Store only the Merkle root; each user submits a proof that the contract verifies."
  ],
  "bad": "Saying it encrypts the transactions. Hashes are fingerprints, not encryption.",
  "see": "blockchain-crypto-basics"
 },
 {
  "q": "How does a digital signature protect a blockchain transaction?",
  "lv": "beg",
  "a": "The sender signs the transaction with their private key; every node verifies the signature with the public key (or address). It proves the owner approved exactly this transaction, and any change to it makes the signature invalid. The private key is never revealed.",
  "pts": [
   "Ethereum and Bitcoin use ECDSA on secp256k1; Solana uses Ed25519.",
   "An Ethereum address is derived from the hash of the public key.",
   "Lost key: nobody can sign for you, so there is no reset."
  ],
  "see": "blockchain-crypto-basics"
 },
 {
  "q": "What is finality, and why should a payment app care about reorgs?",
  "lv": "int",
  "a": "Finality is the point after which a transaction cannot be reversed. Before it, a reorg can replace the latest blocks and drop a transaction you already saw. A payment app should show \"pending\" and only release goods after finality or enough confirmations for the amount.",
  "pts": [
   "PoW gives probabilistic finality (more confirmations = safer).",
   "Ethereum PoS finalises checkpoints after about two epochs (around 13 minutes); BFT chains in seconds.",
   "Indexers must handle reorgs by rolling back data from orphaned blocks."
  ],
  "fu": [
   "What is the difference between a soft fork and a hard fork?",
   "A soft fork tightens rules so old nodes still accept new blocks; a hard fork changes rules so old nodes must upgrade or split off."
  ],
  "bad": "Treating \"included in a block\" as final.",
  "see": "blockchain-consensus"
 },
 {
  "q": "Compare the UTXO model and the account model.",
  "lv": "int",
  "a": "In UTXO (Bitcoin) coins are unspent outputs that a transaction consumes whole, creating new outputs and change. In the account model (Ethereum) each address has a balance and a nonce, and contracts keep their own storage. UTXO is easy to verify in parallel; accounts are simpler to program.",
  "pts": [
   "UTXO: each output can be spent once, which prevents double spends.",
   "Account: the nonce orders transactions and prevents replay.",
   "Smart contract state fits the account model naturally."
  ],
  "see": "blockchain-chain-models"
 },
 {
  "q": "What is the difference between ERC-20, ERC-721 and ERC-1155?",
  "lv": "beg",
  "a": "ERC-20 is for fungible tokens where every unit is the same. ERC-721 is for NFTs where each token id is unique. ERC-1155 holds many token types, fungible and non-fungible, in one contract, with batch transfers.",
  "pts": [
   "ERC-20 uses approve plus transferFrom so contracts can move your tokens.",
   "ERC-1155 suits games with many item types.",
   "Use audited implementations such as OpenZeppelin."
  ],
  "bad": "Writing your own token from scratch for production.",
  "see": "blockchain-solidity"
 },
 {
  "q": "Why should a contract use msg.sender and not tx.origin for authorisation?",
  "lv": "int",
  "a": "<code>tx.origin</code> is the wallet that started the whole transaction, even if several contracts are in between. If a user is tricked into calling a malicious contract, that contract can call yours and pass a <code>tx.origin</code> check as the user. <code>msg.sender</code> is the direct caller, so the attacker contract is seen as itself.",
  "pts": [
   "tx.origin checks enable phishing-style attacks.",
   "msg.sender also works with smart-contract wallets."
  ],
  "see": "blockchain-solidity"
 },
 {
  "q": "What is a seed phrase, and what is an HD wallet?",
  "lv": "beg",
  "a": "A seed phrase (BIP-39) is 12 or 24 words that encode the wallet's master secret. An HD wallet (BIP-32) derives an unlimited tree of key pairs from that seed using derivation paths, so one backup restores every account. Anyone who sees the phrase controls all the funds.",
  "pts": [
   "Ethereum's first account path is usually m/44'/60'/0'/0/0.",
   "Never type it into a website or store it in cloud notes.",
   "Hardware wallets keep the seed off the computer."
  ],
  "see": "blockchain-wallets-deep"
 },
 {
  "q": "What is account abstraction, and what problems does it solve?",
  "lv": "adv",
  "a": "Account abstraction makes the user's account a programmable smart contract instead of a bare key. That enables social recovery, spending limits, batched calls, session keys and gas paid by the app (paymasters). On Ethereum it works through ERC-4337 (user operations and bundlers) and EIP-7702, which lets a normal address delegate to contract code.",
  "pts": [
   "A plain EOA is just a key: lose it and everything is gone.",
   "Paymasters let apps sponsor gas for new users.",
   "New code paths mean new risks: delegate only to audited code."
  ],
  "fu": [
   "What does EIP-712 add to message signing?",
   "Typed, readable fields and a domain (app, chain id, contract) so users see what they sign and signatures cannot be replayed elsewhere."
  ],
  "see": "blockchain-wallets-deep"
 },
 {
  "q": "How do upgradeable smart contracts work, and what are the risks?",
  "lv": "adv",
  "a": "Users call a proxy contract that delegatecalls into an implementation contract while keeping its own storage. Upgrading points the proxy at new code. Risks: storage layout collisions between versions, uninitialised implementations, and whoever holds the upgrade key can replace all logic.",
  "pts": [
   "Patterns: Transparent, UUPS, Beacon.",
   "Use initializers instead of constructors and run storage layout checks.",
   "Protect upgrades with a multisig and a timelock."
  ],
  "bad": "Saying contracts can simply be redeployed with a fix: the address, state and users stay on the old one.",
  "see": "blockchain-dev-tools"
 },
 {
  "q": "How would you test a smart contract before mainnet?",
  "lv": "int",
  "a": "Unit tests for every function and revert, fuzz tests with random inputs, invariant tests that run random call sequences and check rules like \"sum of balances equals total supply\", fork tests against real mainnet state, static analysis such as Slither, then a testnet deployment and an independent audit.",
  "pts": [
   "Foundry and Hardhat are the main frameworks.",
   "Invariants catch bugs that single-function tests miss.",
   "Coverage alone does not prove safety."
  ],
  "see": "blockchain-dev-tools"
 },
 {
  "q": "What is checks-effects-interactions?",
  "lv": "int",
  "a": "It is the ordering rule for functions that call outside: first check the conditions, then update your own state, and only then make external calls or send ETH. If the external contract calls back in, it sees already-updated state, which stops reentrancy.",
  "pts": [
   "Combine with a nonReentrant guard on value-moving functions.",
   "Watch for read-only reentrancy in other protocols that read your state."
  ],
  "code": {
   "l": "text",
   "c": "balances[msg.sender] = 0;               // effect first\n(bool ok, ) = msg.sender.call{value: amt}(\"\"); // interaction last"
  },
  "see": "blockchain-security-deep"
 },
 {
  "q": "What is front-running or MEV, and how can a protocol reduce it?",
  "lv": "adv",
  "a": "Pending transactions are public, so bots and block builders can insert their own transactions before and after a user's (for example a sandwich around a swap) and take the difference. Protocols reduce it with slippage limits and deadlines, commit-reveal schemes, batch auctions and private transaction relays.",
  "pts": [
   "MEV is value extracted by ordering transactions.",
   "Users should always set a minimum output amount."
  ],
  "see": "blockchain-security-deep"
 },
 {
  "q": "Compare optimistic rollups and ZK rollups.",
  "lv": "int",
  "a": "Both execute off chain and post data to layer 1. Optimistic rollups assume batches are valid and allow fraud proofs during a challenge window (often about 7 days for withdrawals). ZK rollups post a validity proof with every batch, so withdrawals can finish once the proof is verified.",
  "pts": [
   "Data on L1 lets users exit even if the operator disappears.",
   "Validiums and sidechains keep data elsewhere and are less secure.",
   "Many rollups still have a central sequencer and upgrade keys."
  ],
  "fu": [
   "Why are bridges a common hack target?",
   "They hold large locked pools and rely on their own validators or message verification, which attackers compromise."
  ],
  "see": "blockchain-scaling"
 },
 {
  "q": "How does an automated market maker set prices?",
  "lv": "int",
  "a": "A pool holds two tokens and a formula sets the price; the classic one is constant product, x * y = k. A trade adds one token and removes enough of the other to keep k constant, so bigger trades get worse prices (price impact). Liquidity providers earn fees.",
  "pts": [
   "Always set a slippage limit.",
   "A single pool's spot price is easy to manipulate with a flash loan, so contracts should not use it as an oracle."
  ],
  "code": {
   "l": "js",
   "c": "const pool = { usdc: 200000, eth: 100 }; // k = 20,000,000\nconst inUsdc = 10000;\nconst out = pool.eth - (pool.usdc * pool.eth) / (pool.usdc + inUsdc);\nconsole.log(out.toFixed(3)); // 4.762, not the 5 ETH spot price suggests"
  },
  "see": "blockchain-defi-basics"
 }
]);
add("gamedev", [
 {
  "q": "How do you use the dot product in a game?",
  "lv": "beg",
  "a": "For two normalised vectors the dot product is the cosine of the angle between them. So it tells you if something is in front (positive) or behind (negative), lets you do field-of-view checks against cos(half angle), and drives diffuse lighting.",
  "pts": [
   "Normalise first, or the result includes the lengths.",
   "Cross product gives a perpendicular vector and left/right side.",
   "Compare squared distances to avoid square roots."
  ],
  "code": {
   "l": "js",
   "c": "const dot = (a, b) => a.x * b.x + a.y * b.y;\nconst facing = { x: 1, y: 0 };\nconsole.log(dot(facing, { x: 0.8, y: 0.6 }) > Math.cos(Math.PI / 4)); // true: inside a 90 deg cone"
  },
  "bad": "Using the angle from atan2 for every check: slower and fiddly with wrap-around.",
  "see": "gamedev-game-math"
 },
 {
  "q": "What are local, world and view space, and why does the order of transforms matter?",
  "lv": "int",
  "a": "Local space is relative to the object's own origin, world space places it in the level, and view space is relative to the camera. A model matrix goes local to world, the view matrix world to camera. Matrix multiplication is not commutative, so the usual order is scale, rotate, then translate; otherwise objects orbit the origin instead of spinning in place.",
  "pts": [
   "Parent-child hierarchies multiply transforms down the tree.",
   "The inverse matrix converts world back to local.",
   "Many aiming bugs are vectors in the wrong space."
  ],
  "see": "gamedev-game-math"
 },
 {
  "q": "Why do engines use quaternions instead of Euler angles for rotation?",
  "lv": "int",
  "a": "Euler angles suffer from gimbal lock and interpolate badly. Quaternions represent any rotation with four numbers, have no gimbal lock, combine cheaply, and slerp gives smooth constant-speed interpolation. Engines still show Euler angles to designers because they are easier to read.",
  "pts": [
   "Keep quaternions normalised.",
   "q and -q are the same rotation; flip one before slerp if the dot product is negative.",
   "Build them from axis-angle or engine helpers, never by editing components."
  ],
  "fu": [
   "What is gimbal lock?",
   "When pitch reaches 90 degrees, two rotation axes line up and you lose one degree of freedom."
  ],
  "see": "gamedev-rotations"
 },
 {
  "q": "Walk me through the rendering pipeline.",
  "lv": "int",
  "a": "Vertices go through the vertex shader, which applies the model-view-projection matrix. Triangles outside the view are clipped and back faces culled. Rasterisation turns triangles into fragments, the fragment shader colours them, and the depth test keeps the closest surface before blending and output.",
  "pts": [
   "Perspective vs orthographic projection.",
   "Depth buffer and z-fighting from a bad near plane.",
   "Draw calls, batching, instancing, LOD and culling reduce work."
  ],
  "fu": [
   "How do you tell if a game is CPU-bound or GPU-bound?",
   "Profile; if lowering resolution barely helps and draw calls are high, it is CPU-bound."
  ],
  "see": "gamedev-rendering-pipeline"
 },
 {
  "q": "What do vertex and fragment shaders do, and what is PBR?",
  "lv": "beg",
  "a": "A vertex shader runs per vertex and transforms its position; a fragment shader runs per covered pixel and computes its colour from textures and lights. PBR (physically based rendering) describes materials with physical values like base colour, metallic and roughness so they look correct under any lighting.",
  "pts": [
   "Compute shaders do general GPU work.",
   "Diffuse uses dot(N, L); specular highlights depend on the view direction.",
   "Shading languages: GLSL, HLSL, MSL, WGSL; SPIR-V is Vulkan's binary format."
  ],
  "see": "gamedev-shaders"
 },
 {
  "q": "How do shadow maps work, and what is shadow acne?",
  "lv": "adv",
  "a": "The scene is rendered from the light into a depth texture. When shading a pixel, you transform it into light space and compare its depth with the stored depth; if something is closer to the light, the pixel is in shadow. Shadow acne is self-shadowing stripes from limited depth precision, fixed with a small depth bias.",
  "pts": [
   "Cascaded shadow maps give sharp shadows near the camera.",
   "Too much bias causes \"peter-panning\" (shadows detach).",
   "Filtering (PCF) softens edges."
  ],
  "see": "gamedev-shaders"
 },
 {
  "q": "What are the broad phase and narrow phase in collision detection?",
  "lv": "int",
  "a": "The broad phase quickly finds pairs that might collide using simple bounds and spatial structures like grids, sort and sweep, or BVH trees, so you avoid testing every pair. The narrow phase runs exact tests (AABB, spheres, SAT, GJK) on those candidates and computes contact information.",
  "pts": [
   "Brute force is n²/2 pairs.",
   "SAT and GJK work for convex shapes; concave meshes get decomposed.",
   "Continuous collision detection stops fast objects tunnelling."
  ],
  "see": "gamedev-collision-deep"
 },
 {
  "q": "How does A* pathfinding work?",
  "lv": "beg",
  "a": "A* repeatedly expands the node with the lowest f = g + h, where g is the cost from the start and h is a heuristic estimate to the goal. If the heuristic never overestimates, the path it finds is the shortest. Dijkstra is A* with h = 0.",
  "pts": [
   "Manhattan distance for 4-way grids, octile or Euclidean for 8-way.",
   "Use a priority queue (binary heap).",
   "3D games search a navmesh; many agents to one goal can share a flow field."
  ],
  "fu": [
   "Hundreds of units need paths to the same target: what do you do?",
   "Compute one flow field from the target and let each unit follow its cell's direction."
  ],
  "see": "gamedev-game-ai"
 },
 {
  "q": "Finite state machine or behaviour tree for enemy AI?",
  "lv": "adv",
  "a": "An FSM is simple and clear for a few states, but transitions multiply as behaviour grows. A behaviour tree composes reusable selectors, sequences and actions, re-evaluated each tick, so complex behaviour stays modular. Utility AI or GOAP suit systems with many competing goals.",
  "pts": [
   "Behaviour trees are built into Unreal.",
   "AI should be fun and readable, not perfect.",
   "Tick distant agents less often."
  ],
  "see": "gamedev-game-ai"
 },
 {
  "q": "Compare how Unity, Unreal and Godot structure game objects.",
  "lv": "beg",
  "a": "Unity uses GameObjects with Components (C# MonoBehaviours) and Prefabs. Unreal uses Actors with Components, written in C++ or Blueprints, with framework classes like Pawn and GameMode. Godot uses trees of Nodes saved as Scenes that can be nested, scripted in GDScript or C#, and connected with signals.",
  "pts": [
   "Lifecycle: Update/FixedUpdate, Tick, _process/_physics_process.",
   "Physics movement belongs in the fixed physics callback.",
   "Check current licence terms before a commercial project."
  ],
  "see": "gamedev-engines-deep"
 }
]);
add("systems", [
 {
  "q": "What is the difference between an array and a pointer in C?",
  "lv": "beg",
  "a": "An array is a block of elements with a fixed size known at compile time; a pointer is a variable that holds an address. In most expressions an array name <b>decays</b> to a pointer to its first element, which is why they look the same, but <code>sizeof</code> gives the whole array size for an array and only the address size for a pointer.",
  "pts": [
   "Passing an array to a function passes a pointer, so you must also pass the length.",
   "<code>a[i]</code> is the same as <code>*(a + i)</code>: pointer arithmetic moves by whole elements.",
   "You cannot assign to an array name, but you can change a pointer."
  ],
  "code": {
   "l": "text",
   "c": "int a[10];\nint *p = a;            /* decays to &a[0] */\nsizeof a;               /* 40 on most platforms */\nsizeof p;               /* 8 on 64-bit */\n\nvoid f(int arr[]) {     /* really int *arr */\n    sizeof arr;         /* 8, not 40! */\n}"
  },
  "fu": [
   "Why does C use a zero byte at the end of strings?",
   "C strings have no stored length. Functions like strlen walk until the zero byte, so a missing terminator makes them read past the end of the buffer."
  ],
  "bad": "Saying \"an array is just a pointer\". It decays to one, but sizeof, assignment and storage differ.",
  "see": "systems-c-basics"
 },
 {
  "q": "In C, what is the difference between <code>const char *p</code> and <code>char *const p</code>?",
  "lv": "int",
  "a": "Read it right to left. <code>const char *p</code> is a pointer to constant characters: you may move <code>p</code> but not change the characters through it. <code>char *const p</code> is a constant pointer to characters: you may change the characters but not point <code>p</code> somewhere else.",
  "pts": [
   "Use <code>const T *</code> for parameters the function only reads; it documents intent and lets callers pass constant data.",
   "<code>const char *const p</code> makes both constant.",
   "Casting away const and writing to truly constant data (like a string literal) is undefined behaviour."
  ],
  "see": "systems-c-basics"
 },
 {
  "q": "What is the difference between <code>malloc</code>, <code>calloc</code> and <code>realloc</code>, and what is the classic realloc bug?",
  "lv": "beg",
  "a": "<code>malloc(n)</code> returns n uninitialised bytes; <code>calloc(count, size)</code> returns zeroed memory and checks the multiplication for overflow; <code>realloc(p, n)</code> resizes a block and may move it. The classic bug is <code>p = realloc(p, n)</code>: if it fails it returns NULL, you lose the old pointer (a leak) and then crash using NULL.",
  "pts": [
   "Always check for NULL.",
   "Assign realloc's result to a temporary, then replace the old pointer on success.",
   "Any pointer into the old block is invalid after realloc moves it.",
   "Every allocation needs exactly one free."
  ],
  "code": {
   "l": "text",
   "c": "int *tmp = realloc(items, new_cap * sizeof *tmp);\nif (tmp == NULL) {\n    return -1;          /* items is still valid */\n}\nitems = tmp;"
  },
  "fu": [
   "Is <code>free(NULL)</code> safe?",
   "Yes, it does nothing. That makes clean-up code simpler."
  ],
  "see": "systems-c-memory"
 },
 {
  "q": "How do you find memory leaks and memory corruption in a C or C++ program?",
  "lv": "int",
  "a": "Build a test configuration with AddressSanitizer (<code>-fsanitize=address -g</code>) and run the test suite in CI: it stops at the first out-of-bounds access, use-after-free or double free with stack traces, and its LeakSanitizer lists leaks at exit. Valgrind does similar checks without recompiling but is much slower. For production leaks, compare heap profiles over time.",
  "pts": [
   "Sanitizers catch bugs at the moment they happen, not later when the program crashes.",
   "Add <code>-fsanitize=undefined</code> for undefined behaviour.",
   "Do not run ASan and Valgrind together.",
   "Static analysers (clang-tidy, <code>-fanalyzer</code>) find some issues without running."
  ],
  "bad": "Adding printf calls and reading the code. Memory bugs often crash far from the cause; tools find the cause.",
  "see": "systems-c-memory"
 },
 {
  "q": "What happens between running <code>cc main.c util.c -o app</code> and getting an executable?",
  "lv": "int",
  "top": true,
  "a": "Four stages. The <b>preprocessor</b> pastes in headers, expands macros and removes <code>#if</code> blocks. The <b>compiler</b> turns each <code>.c</code> file (translation unit) separately into assembly, and the <b>assembler</b> into an object file. The <b>linker</b> combines the object files and libraries, matching every used function and global to exactly one definition.",
  "pts": [
   "Files are compiled independently, so headers share declarations between them.",
   "\"Undefined reference\" is a linker error: something was declared but never defined or not linked.",
   "\"Multiple definition\" usually means a variable was defined in a header.",
   "Static libraries are copied in at link time; shared libraries load at run time."
  ],
  "fu": [
   "Why does a missing <code>-lm</code> give a linker error but not a compile error?",
   "The header declared <code>sqrt</code>, so compilation succeeded; the linker then could not find its definition in the libraries it was given."
  ],
  "see": "systems-c-build"
 },
 {
  "q": "What does the keyword <code>static</code> mean in C?",
  "lv": "int",
  "a": "It depends where it is used. On a function or global variable at file level, it gives <b>internal linkage</b>: the name is private to that source file. On a local variable inside a function, it gives <b>static storage duration</b>: the variable keeps its value between calls and is initialised once.",
  "pts": [
   "Make helper functions static to avoid name clashes and let the compiler optimise.",
   "Static locals make functions non-reentrant and not thread-safe.",
   "In array parameters (<code>int a[static 10]</code>) it promises at least 10 elements, a rare third use."
  ],
  "see": "systems-c-build"
 },
 {
  "q": "Why are C macros risky, and what should you use instead?",
  "lv": "beg",
  "a": "Macros are plain text replacement before compilation, so they ignore types and scope. Missing parentheses change operator precedence, and arguments can be evaluated more than once, so <code>MAX(i++, j)</code> may increment twice. Prefer <code>static inline</code> functions, <code>enum</code> or C23 <code>constexpr</code> constants; keep macros for include guards, conditional compilation and things functions cannot do.",
  "pts": [
   "Wrap every parameter and the whole body in parentheses.",
   "Macros are hard to debug because the compiler sees the expanded code.",
   "Use include guards or <code>#pragma once</code> in headers."
  ],
  "code": {
   "l": "text",
   "c": "#define SQ(x) x * x\nSQ(1 + 2)   /* expands to 1 + 2 * 1 + 2 = 5, not 9 */\n\nstatic inline int sq(int x) { return x * x; }"
  },
  "see": "systems-c-build"
 },
 {
  "q": "Your overflow check <code>if (x + 1 &lt; x)</code> works in a debug build but disappears at <code>-O2</code>. Why?",
  "lv": "adv",
  "a": "Signed integer overflow is undefined behaviour in C, so the compiler may assume it never happens. Under that assumption <code>x + 1 &lt; x</code> is always false, and the optimiser deletes the check. Check before the operation (<code>if (x == INT_MAX)</code>), use C23 <code>ckd_add</code> or compiler builtins like <code>__builtin_add_overflow</code>, or use unsigned types, which wrap by definition.",
  "pts": [
   "UB is not \"whatever the hardware does\": the optimiser reasons from it.",
   "Debug and release builds can behave differently when code has UB.",
   "UndefinedBehaviorSanitizer (<code>-fsanitize=undefined</code>) reports overflow at run time.",
   "<code>-fwrapv</code> makes signed overflow wrap, but it is non-standard."
  ],
  "code": {
   "l": "text",
   "c": "#include <stdckdint.h>   /* C23 */\n\nint total;\nif (ckd_add(&total, a, b)) {\n    /* overflow: handle it */\n}"
  },
  "fu": [
   "Name two other kinds of undefined behaviour.",
   "Reading an uninitialised variable, out-of-bounds array access, dereferencing NULL, strict aliasing violations, data races."
  ],
  "see": "systems-c-ub"
 },
 {
  "q": "What is <code>volatile</code> for in C, and why is it not a tool for thread safety?",
  "lv": "int",
  "a": "<code>volatile</code> tells the compiler every read and write of a variable really happens and must not be cached or removed. It is meant for memory-mapped hardware registers and variables changed by signal handlers. It does not make operations atomic and does not order memory between CPU cores, so for threads you need <code>_Atomic</code> or a mutex.",
  "pts": [
   "<code>counter++</code> on a volatile is still read-modify-write, so updates can be lost.",
   "C11 added a memory model, <code>&lt;stdatomic.h&gt;</code> and <code>&lt;threads.h&gt;</code>.",
   "A data race is undefined behaviour."
  ],
  "bad": "\"volatile makes a variable thread-safe.\" That is true in Java, not in C or C++.",
  "see": "systems-c-ub"
 },
 {
  "q": "What is the difference between <code>String</code> and <code>&amp;str</code> in Rust, and which should a function take?",
  "lv": "beg",
  "top": true,
  "a": "<code>String</code> is an owned, growable UTF-8 buffer on the heap; <code>&amp;str</code> is a borrowed view of UTF-8 text that lives somewhere else (a String, a literal, part of a file). A function that only reads text should take <code>&amp;str</code>, because callers can pass both a <code>&amp;String</code> and a literal. Take <code>String</code> only when the function needs to own or store the text.",
  "pts": [
   "String literals have type <code>&amp;'static str</code>.",
   "<code>&amp;String</code> automatically converts to <code>&amp;str</code> (deref coercion).",
   "The same idea applies to <code>Vec&lt;T&gt;</code> and <code>&amp;[T]</code>.",
   "Slicing by byte index inside a multi-byte character panics."
  ],
  "code": {
   "l": "rust",
   "c": "fn greet(name: &str) -> String {\n    format!(\"Hello, {name}\")\n}\n\nlet owned = String::from(\"Ana\");\ngreet(&owned);     // &String -> &str\ngreet(\"Ben\");      // literal"
  },
  "see": "systems-rust-ownership"
 },
 {
  "q": "When would you use <code>Box</code>, <code>Rc</code>, <code>Arc</code> and <code>RefCell</code> in Rust?",
  "lv": "int",
  "a": "<code>Box&lt;T&gt;</code> puts a single-owner value on the heap, for recursive types, big values or trait objects. <code>Rc&lt;T&gt;</code> gives several owners in one thread; <code>Arc&lt;T&gt;</code> is the thread-safe version with an atomic count. <code>RefCell&lt;T&gt;</code> allows mutation behind a shared reference by checking the borrow rules at run time. Shared and mutable means <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> in one thread or <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> across threads.",
  "pts": [
   "Rc is not Send, so the compiler stops you sending it to another thread.",
   "RefCell panics if you break the rules at run time (two mutable borrows).",
   "Rc cycles leak: use <code>Weak</code> for back-references.",
   "Reach for these only when single ownership plus borrowing does not fit."
  ],
  "fu": [
   "Why not use Arc everywhere to be safe?",
   "Atomic reference counting costs more than Rc, and needing many shared owners often signals a design that could use plain ownership and borrowing."
  ],
  "see": "systems-rust-ownership"
 },
 {
  "q": "Why does this Rust function need a lifetime annotation, and what are the elision rules?",
  "lv": "int",
  "a": "The function returns a reference that could come from either parameter, so the compiler cannot tell how long the result is valid. <code>'a</code> says the result lives no longer than both inputs. Elision rules fill in lifetimes for common cases: each reference parameter gets its own lifetime; if there is exactly one input lifetime, the output uses it; in methods with <code>&amp;self</code>, the output uses the lifetime of <code>self</code>.",
  "pts": [
   "Lifetimes describe relationships; they never make data live longer.",
   "Structs holding references need a lifetime parameter.",
   "<code>'static</code> means the data can live for the whole program."
  ],
  "code": {
   "l": "rust",
   "c": "// Without 'a: \"missing lifetime specifier\"\nfn longest<'a>(x: &'a str, y: &'a str) -> &'a str {\n    if x.len() >= y.len() { x } else { y }\n}"
  },
  "see": "systems-rust-ownership"
 },
 {
  "q": "How does Rust handle \"no value\" without null, and why is that safer?",
  "lv": "beg",
  "a": "A value that may be missing has type <code>Option&lt;T&gt;</code>, which is either <code>Some(value)</code> or <code>None</code>. You cannot use the inner value without handling the <code>None</code> case, because <code>match</code> must be exhaustive and the types differ. Forgotten null checks become compile errors instead of crashes.",
  "pts": [
   "<code>Option&lt;&amp;T&gt;</code> and <code>Option&lt;Box&lt;T&gt;&gt;</code> take the same memory as a raw pointer (null-pointer optimisation).",
   "Helpers: <code>map</code>, <code>unwrap_or</code>, <code>?</code>, <code>if let</code>, <code>let else</code>.",
   "Enums with data model states, so impossible combinations cannot be represented."
  ],
  "code": {
   "l": "rust",
   "c": "fn find_user(id: u32) -> Option<String> {\n    if id == 1 { Some(\"ana\".into()) } else { None }\n}\n\nmatch find_user(2) {\n    Some(name) => println!(\"found {name}\"),\n    None => println!(\"no such user\"),\n}"
  },
  "see": "systems-rust-types"
 },
 {
  "q": "What is the difference between <code>impl Trait</code> (or generics) and <code>dyn Trait</code> in Rust?",
  "lv": "int",
  "top": true,
  "a": "Generics and <code>impl Trait</code> use <b>static dispatch</b>: the compiler makes a specialised copy for each concrete type, so calls can be inlined and are as fast as hand-written code. <code>dyn Trait</code> uses <b>dynamic dispatch</b> through a vtable, so one list can hold different types (<code>Vec&lt;Box&lt;dyn Shape&gt;&gt;</code>) at the cost of an indirect call and usually a heap allocation.",
  "pts": [
   "Generics can grow binary size and compile time (monomorphisation).",
   "<code>dyn</code> needs the value behind a pointer: <code>&amp;dyn</code>, <code>Box&lt;dyn&gt;</code>, <code>Arc&lt;dyn&gt;</code>.",
   "Returning <code>impl Iterator</code> hides a complex concrete type.",
   "Not every trait can be used as <code>dyn</code> (it must be dyn-compatible, formerly \"object safe\")."
  ],
  "see": "systems-rust-traits"
 },
 {
  "q": "When would you use an associated type instead of a generic parameter on a trait?",
  "lv": "adv",
  "a": "Use an associated type when each implementing type has exactly one natural choice, like <code>Iterator::Item</code>: a type is an iterator of one kind of item. Use a generic parameter when one type should implement the trait many times for different types, like <code>From&lt;T&gt;</code>. Associated types also make bounds shorter for users.",
  "pts": [
   "<code>impl Iterator for Counter { type Item = u32; ... }</code>",
   "A type can implement <code>From&lt;u32&gt;</code> and <code>From&lt;String&gt;</code> at once.",
   "Bounds can constrain associated types: <code>I: Iterator&lt;Item = u32&gt;</code>."
  ],
  "see": "systems-rust-traits"
 },
 {
  "q": "What does the <code>?</code> operator do in Rust?",
  "lv": "beg",
  "a": "On a <code>Result</code>, <code>?</code> gives you the <code>Ok</code> value, or returns early from the function with the error. Before returning, it converts the error with <code>From</code>, so several error types can flow into one function error type. On an <code>Option</code> it returns <code>None</code> early.",
  "pts": [
   "The function must itself return a <code>Result</code> or <code>Option</code>.",
   "It replaces verbose match blocks while keeping errors explicit.",
   "<code>main</code> can return <code>Result</code> so <code>?</code> works there too."
  ],
  "code": {
   "l": "rust",
   "c": "fn read_port(path: &str) -> Result<u16, Box<dyn std::error::Error>> {\n    let text = std::fs::read_to_string(path)?; // io::Error\n    let port = text.trim().parse::<u16>()?;    // ParseIntError\n    Ok(port)\n}"
  },
  "see": "systems-rust-errors"
 },
 {
  "q": "When do you use <code>thiserror</code>, <code>anyhow</code>, and <code>panic!</code> in Rust?",
  "lv": "int",
  "a": "Use <code>thiserror</code> to define typed error enums in libraries and domain code, so callers can match on specific failures. Use <code>anyhow</code> in applications where you mostly report errors: it holds any error and lets you add context like \"while loading config\". Use <code>panic!</code> (and <code>expect</code>) only for bugs and broken invariants, never for bad input, missing files or network failures.",
  "pts": [
   "Library errors are part of the public API.",
   "<code>.context()</code> builds a readable chain of causes.",
   "A panic in a server request handler is a bug to fix.",
   "<code>expect(\"why this cannot fail\")</code> beats a bare <code>unwrap()</code>."
  ],
  "bad": "Returning <code>Result&lt;T, String&gt;</code> everywhere: callers cannot tell errors apart without parsing text.",
  "see": "systems-rust-errors"
 },
 {
  "q": "What is <code>Cargo.lock</code>, and how do Cargo features work?",
  "lv": "beg",
  "a": "<code>Cargo.toml</code> lists version ranges; <code>Cargo.lock</code> records the exact versions resolved, so every build and teammate uses the same dependencies. Commit it (Cargo now recommends this for libraries too). Features are named compile-time switches that enable optional code and dependencies; they are additive, so if any crate in the build enables a feature, it is on for all.",
  "pts": [
   "<code>cargo update</code> moves to newer compatible versions.",
   "Semver: <code>\"1.4\"</code> allows any 1.x from 1.4; for 0.x, the minor number is breaking.",
   "Never write a feature that removes functionality.",
   "Enable only the features you need to keep compile times down."
  ],
  "see": "systems-cargo"
 },
 {
  "q": "Why do you write <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> to share data between threads in Rust? Why not just one of them?",
  "lv": "int",
  "a": "<code>Arc</code> solves ownership: several threads need to keep the data alive, and the atomic reference count frees it when the last one is done. <code>Mutex</code> solves mutation: only one thread may change the data at a time. Arc alone only gives shared read access, and a Mutex alone cannot be owned by several threads (except with scoped threads, which may borrow it).",
  "pts": [
   "The compiler enforces this through <code>Send</code> and <code>Sync</code>.",
   "Use <code>RwLock</code> for read-mostly data and atomics for simple counters.",
   "Channels avoid shared state entirely.",
   "Rust prevents data races, not deadlocks."
  ],
  "code": {
   "l": "rust",
   "c": "let hits = Arc::new(Mutex::new(0));\nlet h = {\n    let hits = Arc::clone(&hits);\n    std::thread::spawn(move || *hits.lock().unwrap() += 1)\n};\nh.join().unwrap();"
  },
  "see": "systems-rust-concurrency"
 },
 {
  "q": "A Tokio web service becomes unresponsive under load although CPU usage is low. A handler calls a synchronous database driver. What is happening?",
  "lv": "adv",
  "a": "The synchronous call blocks a Tokio worker thread. Tokio runs many tasks on a few threads and can only switch at <code>.await</code> points, so a blocked thread stalls every task scheduled on it; with all workers blocked, the whole service stops responding. Use an async driver, or move the blocking call to <code>tokio::task::spawn_blocking</code>.",
  "pts": [
   "Same problem with <code>std::thread::sleep</code>, heavy CPU loops and sync file I/O.",
   "Do not hold a <code>std::sync::Mutex</code> guard across <code>.await</code>.",
   "tokio-console helps find tasks that do not yield."
  ],
  "code": {
   "l": "rust",
   "c": "let report = tokio::task::spawn_blocking(move || {\n    build_report_sync(&conn) // runs on the blocking pool\n}).await?;"
  },
  "see": "systems-rust-concurrency"
 },
 {
  "q": "How do you call a C library from Rust safely?",
  "lv": "adv",
  "a": "Declare the C functions in an <code>unsafe extern \"C\"</code> block (required in the 2024 edition), usually generated by <code>bindgen</code>. Then wrap them in a small safe Rust API: convert strings with <code>CString</code>/<code>CStr</code>, check null pointers, make sure the right side frees each allocation (often with a <code>Drop</code> implementation), and keep every <code>unsafe</code> block tiny with a <code>// SAFETY:</code> comment.",
  "pts": [
   "Use <code>#[repr(C)]</code> for shared structs and C types like <code>c_int</code>.",
   "Never let a Rust panic unwind across the C boundary.",
   "Memory allocated by C must be freed by C.",
   "Test unsafe code with Miri and sanitizers."
  ],
  "code": {
   "l": "rust",
   "c": "use std::ffi::{c_char, CString};\n\nunsafe extern \"C\" {\n    fn strlen(s: *const c_char) -> usize;\n}\n\npub fn c_len(s: &str) -> usize {\n    let c = CString::new(s).expect(\"no interior NUL\");\n    // SAFETY: c is a valid zero-terminated string.\n    unsafe { strlen(c.as_ptr()) }\n}"
  },
  "see": "systems-rust-unsafe"
 }
]);
add("desktop", [
 {
  "q": "How do you implement deep links (like <code>myapp://invite/123</code>) in an Electron app, and what are the risks?",
  "lv": "int",
  "a": "Register the protocol with <code>app.setAsDefaultProtocolClient</code> and in the installer, take a single-instance lock, and handle the URL in <code>second-instance</code> (Windows and Linux, from argv) and <code>open-url</code> (macOS). Any web page can trigger the link, so treat it as untrusted input: parse it, allow only known actions, and never run commands or open arbitrary paths from it.",
  "pts": [
   "<code>requestSingleInstanceLock()</code> sends the link to the running app.",
   "Validate with <code>new URL()</code> and an allow-list.",
   "Store secrets with <code>safeStorage</code>, not plain files."
  ],
  "fu": [
   "Why must the Tray object be kept in a variable?",
   "If nothing references it, it is garbage-collected and the icon disappears."
  ],
  "see": "desktop-native-features"
 },
 {
  "q": "How does Tauri 2 control what the frontend is allowed to do?",
  "lv": "adv",
  "a": "Through capabilities: JSON files that grant specific permissions from the core and plugins to specific windows, optionally with scopes such as allowed file paths. Nothing is allowed by default, so even if the web frontend is compromised by XSS it can only call the commands and paths you granted.",
  "pts": [
   "Custom Rust commands via <code>#[tauri::command]</code> and <code>invoke</code>.",
   "Give remote-content windows a separate minimal capability.",
   "Validate command inputs in Rust.",
   "Web view differs per OS: WebView2, WKWebView, WebKitGTK."
  ],
  "bad": "Granting broad file system permissions so that everything works.",
  "see": "desktop-tauri-deep"
 }
]);
})(window.SCHOOL_INTERVIEW = window.SCHOOL_INTERVIEW || {});
