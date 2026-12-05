/* Interview Prep: how to answer, the interview process, and behavioral interviews.
   Read by interview.js (window.SCHOOL_IV_METHOD and window.SCHOOL_IV_BEHAVIORAL). */
(function () {
  function qa(q, a) { return '<details class="qa"><summary>' + q + '</summary><div>' + a + '</div></details>'; }
  function star(s, t, a, r) {
    return '<div class="tw"><table><tr><th>Part</th><th>What to say</th></tr>' +
      '<tr><td><b>S</b>ituation</td><td>' + s + '</td></tr><tr><td><b>T</b>ask</td><td>' + t + '</td></tr>' +
      '<tr><td><b>A</b>ction</td><td>' + a + '</td></tr><tr><td><b>R</b>esult</td><td>' + r + '</td></tr></table></div>';
  }

  window.SCHOOL_IV_METHOD = [
{ id: 'how-to-answer', t: 'How to Answer Technical Questions',
  b: '<p>Most technical interview questions are not about memory. The interviewer wants to see that you <b>understand</b> the idea, can <b>explain</b> it simply, and know <b>when it helps and when it hurts</b>. One simple shape works for almost every question.</p>' +
  '<h3>The four-part answer</h3>' +
  '<ol class="flow"><li><span><b>What it is</b>, in one sentence, in plain words. Start with the answer, not with "So, basically..."</span></li>' +
  '<li><span><b>Why it matters</b>: the problem it solves.</span></li>' +
  '<li><span><b>A short example</b>: from your own work if possible, or a tiny code sample.</span></li>' +
  '<li><span><b>The trade-off</b>: when you would <i>not</i> use it, or a common pitfall. This is what separates a senior answer from a junior one.</span></li></ol>' +
  '<p>Aim for 30–90 seconds, then stop and let the interviewer ask more. A short, clear answer that invites a follow-up beats a five-minute speech.</p>' +
  '<h3>Example: "What is an index in a database?"</h3>' +
  '<div class="tw"><table><tr><th>Weak answer</th><th>Strong answer</th></tr><tr>' +
  '<td>"It makes queries faster."</td>' +
  '<td><b>What:</b> "An index is a separate sorted structure, usually a B-tree, that lets the database find rows without reading the whole table." ' +
  '<b>Why:</b> "Without it, a search on a big table is a full scan." <b>Example:</b> "In my last project, adding an index on <code>(user_id, created_at)</code> took the orders page from 800 ms to 5 ms." ' +
  '<b>Trade-off:</b> "Every index slows down inserts and updates and uses disk, so I add indexes for the queries we actually run, and check with EXPLAIN."</td></tr></table></div>' +
  '<h3>Habits that score points</h3>' +
  '<ul><li><b>Ask a clarifying question</b> when a question is vague: "Do you mean in the browser or in Node?" It shows you know the answer depends on context.</li>' +
  '<li><b>Think aloud.</b> Silence gives the interviewer nothing to score. Say what you are considering and why.</li>' +
  '<li><b>Use real experience.</b> "In ShopLite I used an idempotency key so a double click never created two orders" is worth more than a textbook definition.</li>' +
  '<li><b>Name the trade-off yourself</b> before they ask.</li>' +
  '<li><b>Be honest when you do not know.</b> Say what you do know and how you would find out: "I have not used Kafka in production. I know it is a log split into partitions, and ordering is only per partition. I would check how consumer groups share partitions." That is a good answer.</li></ul>' +
  '<h3>What interviewers expect at each level</h3>' +
  '<div class="tw"><table><tr><th>Level</th><th>They listen for</th></tr>' +
  '<tr><td>Junior</td><td>Correct basics, clear explanations, willingness to learn, clean code.</td></tr>' +
  '<tr><td>Mid</td><td>Can build features alone; knows common pitfalls; testing and debugging habits; some trade-offs.</td></tr>' +
  '<tr><td>Senior</td><td>Trade-offs first; failure modes; scale, security, operations; examples of decisions they owned.</td></tr>' +
  '<tr><td>Staff / lead</td><td>Cross-team impact, long-term thinking, raising others, making ambiguous problems clear.</td></tr></table></div>' +
  '<h3>How to use the interview lessons on this site</h3>' +
  '<ol class="flow"><li><span>Every topic ends with an <b>Interview Questions</b> lesson. Answers are hidden: say yours out loud first, then open and compare.</span></li>' +
  '<li><span>Start with <a href="#iv-roles">Top Questions by Role</a> for your target job.</span></li>' +
  '<li><span>Mark weak questions and repeat them two days later, then a week later (spaced repetition).</span></li>' +
  '<li><span>Record yourself answering three questions. Listen back: is the first sentence the answer?</span></li></ol>' +
  '<div class="mistake"><b>Common mistakes</b><ul><li>Memorising definitions without being able to give an example.</li><li>Answering a different, easier question than the one asked.</li><li>Talking for five minutes without checking if the interviewer wants more.</li><li>Pretending to know. Interviewers notice, and it costs trust.</li></ul></div>' +
  '<h3>Check yourself</h3>' +
  qa('What are the four parts of a strong technical answer?', '<p>What it is (one sentence), why it matters, a short example, and the trade-off or pitfall.</p>') +
  qa('The interviewer asks about a tool you have never used. What do you do?', '<p>Say so honestly, then share what you do know about the problem it solves or similar tools, and how you would learn it. Reasoning out loud still earns points.</p>') +
  qa('Why mention a trade-off even if not asked?', '<p>It shows you understand the idea deeply enough to know its limits. That is the main signal of seniority.</p>') },

{ id: 'process', t: 'The Interview Process and a Study Plan',
  b: '<p>Most software interviews follow the same stages. Knowing what each one scores lets you prepare for the right thing.</p>' +
  '<div class="tw"><table><tr><th>Round</th><th>What happens</th><th>What is scored</th><th>Prepare with</th></tr>' +
  '<tr><td>Recruiter screen</td><td>20–30 min call about you and the role</td><td>Communication, motivation, salary range, logistics</td><td>Your 60-second introduction (<a href="#iv-behavioral-common">Behavioral</a>)</td></tr>' +
  '<tr><td>Technical screen</td><td>Questions on your stack, sometimes a small coding task</td><td>Fundamentals, clarity</td><td><a href="#iv-roles">Top Questions by Role</a></td></tr>' +
  '<tr><td>Live coding</td><td>Solve 1–2 problems while talking</td><td>Problem solving, code quality, testing, communication</td><td><a href="#iv-dsa">DSA Patterns</a></td></tr>' +
  '<tr><td>Take-home</td><td>Build a small app in a few hours</td><td>Structure, tests, README, judgement</td><td><a href="#zero2cloud">Zero to Cloud</a> standards and tests</td></tr>' +
  '<tr><td>System design</td><td>Design a system on a whiteboard</td><td>Requirements, trade-offs, scaling, failure handling</td><td><a href="#iv-system-design">System Design Interview</a></td></tr>' +
  '<tr><td>Behavioral</td><td>Stories about your past work</td><td>Ownership, teamwork, conflict, learning</td><td><a href="#iv-behavioral">STAR stories</a></td></tr>' +
  '<tr><td>Hiring manager / final</td><td>Fit with team and goals</td><td>Motivation, growth, questions you ask</td><td>Questions to ask (<a href="#iv-behavioral-questions-to-ask">list</a>)</td></tr></table></div>' +
  '<h3>A 4-week plan (about 1–2 hours a day)</h3>' +
  '<div class="tw"><table><tr><th>Week</th><th>Focus</th></tr>' +
  '<tr><td>1</td><td>Fundamentals and your main stack: the interview lessons of the topics you use every day. Write your 60-second introduction and 6 STAR stories.</td></tr>' +
  '<tr><td>2</td><td>DSA: method lesson, then 2 patterns a day; solve 2–3 problems per pattern, timed, out loud.</td></tr>' +
  '<tr><td>3</td><td>System design: framework, estimation, building blocks, then one worked design a day. Draw it yourself before reading.</td></tr>' +
  '<tr><td>4</td><td>Mock interviews (with a friend or recorded), weak spots, company research, questions to ask.</td></tr></table></div>' +
  '<p><b>Only one week?</b> Day 1: introduction and stories. Days 2–3: top questions for your role. Days 4–5: the 8 most common DSA patterns (arrays and hashing, two pointers, sliding window, binary search, trees, graphs BFS/DFS, heaps, 1D DP). Day 6: system design framework and URL shortener. Day 7: one full mock interview.</p>' +
  '<h3>Your portfolio talking points</h3>' +
  '<p>If you built the <a href="#zero2cloud">Zero to Cloud</a> project, you can talk about real decisions: preventing overselling with a conditional update, the outbox pattern for reliable emails, verifying webhooks with HMAC, keyset pagination, zero-downtime deploys with a preStop hook, and the bugs your tests caught. Prepare a 2-minute walkthrough and its <a href="#zero2cloud-interview">interview questions</a>.</p>' +
  '<h3>On the day</h3>' +
  '<ul><li>Test camera, microphone and screen sharing 15 minutes early; close notifications.</li><li>Have water, paper and a pen.</li><li>Write down the interviewer\'s name and use it.</li><li>If you get stuck, say what you are thinking and ask for a hint. Asking is better than freezing.</li><li>After each round, write down the questions you got. They are your best study list.</li></ul>' +
  '<h3>Check yourself</h3>' +
  qa('What does a take-home assignment really score?', '<p>Judgement: clean structure, sensible scope, tests, a clear README with how to run it and what you would do next. Not the number of features.</p>') +
  qa('You have one week. What do you study first?', '<p>Your introduction and stories, then the top questions for your role, then the most common DSA patterns, then one system design framework, then a mock interview.</p>') },
  ];

  window.SCHOOL_IV_SCENARIOS = [
{ id: 'how-to-answer', t: 'How to Answer Scenario Questions',
  b: '<p>Scenario questions describe a real situation and ask "What would you do?": <i>"Checkout is returning errors for 5% of users after this morning\'s release."</i> There is rarely one right answer. The interviewer is scoring <b>how you think</b>: your order of actions, what you check, how you protect users, and how you communicate.</p>' +
  '<h3>The method: six steps, in this order</h3>' +
  '<ol class="flow"><li><span><b>Clarify.</b> Ask 1–3 short questions: how many users, since when, what changed, what is the business impact? Say your assumptions out loud.</span></li>' +
  '<li><span><b>Mitigate first.</b> If users are hurt now, stop the bleeding before looking for the root cause: roll back the release, turn off the feature flag, scale up, fail over, or block the bad traffic.</span></li>' +
  '<li><span><b>Investigate with data.</b> Name the exact signals you would look at: error rate and latency dashboards, logs for one failing request id, traces, recent deploys and config changes, database metrics.</span></li>' +
  '<li><span><b>Fix the root cause</b>, and say how you would verify it (a test that reproduces it, a canary release, a metric going back to normal).</span></li>' +
  '<li><span><b>Prevent it</b> from happening again: a test, an alert, a limit, a code review rule, a runbook, a blameless postmortem.</span></li>' +
  '<li><span><b>Communicate</b> throughout: tell stakeholders the impact and the next update time; write down the timeline.</span></li></ol>' +
  '<p>Not every scenario is an incident. For <b>design</b> scenarios ("traffic will grow 10x next month") replace Mitigate with <b>Measure</b> (find the real bottleneck first) and <b>Options</b> (two or three choices with their trade-offs). For <b>people</b> scenarios ("two seniors disagree") use: listen to both, find the shared goal, decide with data, write the decision down, follow up.</p>' +
  '<h3>A worked example</h3>' +
  '<p><b>"After today\'s release, the orders API p95 latency went from 120 ms to 2 s. What do you do?"</b></p>' +
  '<div class="tw"><table><tr><th>Step</th><th>What to say</th></tr>' +
  '<tr><td>Clarify</td><td>"Is it all endpoints or only orders? All users? Did the release include a database migration or only code?"</td></tr>' +
  '<tr><td>Mitigate</td><td>"Latency started with the release and users are affected, so I would roll back first. Our images are tagged by commit, so rollback is one deploy of the previous version."</td></tr>' +
  '<tr><td>Investigate</td><td>"Then I compare the two versions: traces of a slow request to see where the time goes, the database slow query log, and the diff. A typical cause is a new query without an index, or an N+1 loop."</td></tr>' +
  '<tr><td>Fix</td><td>"Say the trace shows a new query scanning the orders table. I add the right index with CREATE INDEX CONCURRENTLY, confirm with EXPLAIN ANALYZE, and release again behind a canary."</td></tr>' +
  '<tr><td>Prevent</td><td>"Add a load test with production-sized data to the pipeline, an alert on p95, and a review checklist item for new queries."</td></tr>' +
  '<tr><td>Communicate</td><td>"Post in the incident channel when we roll back, again when it is fixed, and write a short blameless postmortem."</td></tr></table></div>' +
  '<h3>What separates junior and senior answers</h3>' +
  '<div class="tw"><table><tr><th>Junior answer</th><th>Senior answer</th></tr>' +
  '<tr><td>Starts debugging the code while users are still affected.</td><td>Protects users first (rollback, flag, scale), then debugs.</td></tr>' +
  '<tr><td>"I would check the logs."</td><td>Names which logs, which metric, which query, which command, and what result would confirm or rule out each idea.</td></tr>' +
  '<tr><td>One guess at the cause.</td><td>Two or three hypotheses, ordered by likelihood and cost to check.</td></tr>' +
  '<tr><td>Stops when it is fixed.</td><td>Adds prevention: test, alert, guardrail, postmortem.</td></tr>' +
  '<tr><td>Works alone and quietly.</td><td>Communicates impact and updates to the team and stakeholders.</td></tr></table></div>' +
  '<div class="mistake"><b>Common mistakes</b><ul><li>Jumping to a solution before asking a single question.</li><li>Rewriting the system as the answer to an incident.</li><li>Blaming a person instead of fixing the process.</li><li>Inventing certainty: say "my first hypothesis is..." instead.</li></ul></div>' +
  '<h3>Practise</h3><p>Every topic\'s Interview Questions lesson ends with <b>Real-world scenarios</b>. The lessons below collect them by role. Answer out loud with the six steps, then open the model answer and compare your order of actions.</p>' +
  '<h3>Check yourself</h3>' +
  qa('Why mitigate before finding the root cause?', '<p>Users are being hurt right now. A rollback or feature flag often takes minutes, while a root cause can take hours. You can investigate calmly once the damage has stopped.</p>') +
  qa('A design scenario has no outage. What replaces "Mitigate"?', '<p>Measure (find the real bottleneck with data) and Options (two or three approaches with trade-offs), then choose and explain why.</p>') +
  qa('What turns "I would check the logs" into a strong answer?', '<p>Being specific: which signal, which tool or command, what you expect to see, and what each result would tell you.</p>') },
  ];

  window.SCHOOL_IV_BEHAVIORAL = [
{ id: 'star', t: 'The STAR Method and Your Story Bank',
  b: '<p>Behavioral questions start with "Tell me about a time when...". The interviewer believes that how you acted before predicts how you will act again. Answer every one with a short true story in the <b>STAR</b> shape.</p>' +
  '<ol class="flow"><li><span><b>Situation</b>: the context in one or two sentences. Where, when, what was at stake.</span></li>' +
  '<li><span><b>Task</b>: what <i>you</i> had to achieve.</span></li>' +
  '<li><span><b>Action</b>: what <i>you</i> did, step by step. This is 60% of the answer. Say "I", not "we".</span></li>' +
  '<li><span><b>Result</b>: what happened, with a number if possible, and what you learned.</span></li></ol>' +
  '<p>Keep it to about 2 minutes. Then stop; the interviewer will dig into what interests them.</p>' +
  '<h3>Build a story bank: 6 stories cover almost every question</h3>' +
  '<div class="tw"><table><tr><th>Story about</th><th>Answers questions like</th></tr>' +
  '<tr><td>A hard technical problem you solved</td><td>Proudest work; technical challenge; going deep</td></tr>' +
  '<tr><td>A disagreement you handled well</td><td>Conflict; pushback; working with difficult people</td></tr>' +
  '<tr><td>A mistake or failure</td><td>Failure; production incident; feedback you received</td></tr>' +
  '<tr><td>A tight deadline</td><td>Pressure; prioritisation; trade-offs</td></tr>' +
  '<tr><td>Leading without being the boss</td><td>Leadership; influence; mentoring</td></tr>' +
  '<tr><td>Learning something fast</td><td>Ambiguity; new technology; growth</td></tr></table></div>' +
  '<p>Write each story as STAR bullet points (not full sentences) and practise saying them. Adjust the emphasis to the question.</p>' +
  '<h3>A full example</h3>' +
  '<p><b>"Tell me about a time you fixed a serious problem in production."</b></p>' +
  star('Our online shop sometimes sold more items than we had in stock during sales. Customers got cancellation emails and support was overloaded.',
       'I was asked to find the cause and make sure it could not happen again.',
       'I reproduced it with a test that sent five orders at the same moment for two items. I found that the code read the stock, then updated it in a separate step, so two requests could both see "1 left". I changed it to a single conditional update, <code>stock = stock - n WHERE stock &gt;= n</code>, inside a transaction, added a database check that stock can never go below zero, and kept the concurrency test in CI.',
       'Overselling stopped completely; the next sale had zero cancellations. I also wrote a short note for the team on race conditions, and we found and fixed the same pattern in the coupon code.') +
  '<div class="mistake"><b>Common mistakes</b><ul><li>"We did..." for the whole story: the interviewer cannot tell what <i>you</i> did.</li><li>A long situation and a tiny action part.</li><li>No result, or a result without numbers or learning.</li><li>Stories that blame others.</li><li>Inventing stories. Follow-up questions expose them quickly.</li></ul></div>' +
  '<h3>Check yourself</h3>' +
  qa('Which part of STAR should be the longest?', '<p>Action: what you personally did and why.</p>') +
  qa('Why keep a story bank instead of preparing an answer per question?', '<p>There are hundreds of possible questions but only a few kinds. Six strong, practised stories can be adapted to almost all of them.</p>') },

{ id: 'common', t: 'Common Behavioral Questions with Model Answers',
  b: '<p>Model answers in simple English. Use them as a shape, and fill them with your own true stories.</p>' +
  qa('Tell me about yourself.', '<p>Present → past → future, in about 60 seconds.</p><p><i>"I am a full-stack developer with three years of experience, mostly TypeScript, React and Node with PostgreSQL. In my current role I own the checkout service for an online shop; recently I made it safe under heavy sales traffic and moved our deployments to containers with zero downtime. Before that I worked on internal dashboards, where I learned to care about performance and clean APIs. Now I want to work on larger systems with a strong engineering culture, which is why this role interests me."</i></p><p>Do not tell your life story; do connect it to the job.</p>') +
  qa('Why do you want to work here?', '<p>Show you researched them: their product, a technical blog post, their scale or their users. Connect it to what you want to learn and what you bring. <i>"You serve millions of payments a day, and I enjoy correctness problems like idempotency and reconciliation. I have built that on a small scale and want to do it at yours."</i></p>') +
  qa('Why are you leaving your current job?', '<p>Stay positive and forward-looking: growth, scope, technology, or the kind of problems you want. Never criticise your current employer.</p>') +
  qa('Tell me about a conflict with a teammate.', star('A teammate wanted to add a new message broker for one feature; I thought a jobs table in our existing database was enough.', 'We had to agree before the sprint planning.', 'I asked to talk one-to-one, listened to his reasons (future scale), and wrote both options down with cost, risk and effort. We agreed on clear numbers that would justify the broker later.', 'We shipped with the jobs table in two days. Six months later we were still far below the limit. We kept the document as our first architecture decision record.') + '<p>Show respect, data and a shared goal.</p>') +
  qa('Tell me about a failure.', '<p>Pick a real failure with a real lesson, not a disguised strength. Spend most of the time on what you changed afterwards.</p>' + star('I deployed a database migration that renamed a column.', 'The deploy needed to be routine.', 'During the rolling deploy, old pods still used the old name and errored for two minutes. I rolled forward with a fix, then wrote the incident review.', 'We adopted expand-and-contract migrations and added a question about backwards compatibility to our pull-request template. It has not happened again.')) +
  qa('Describe a time you worked under a tight deadline.', '<p>Show prioritisation: what you cut, what you kept, how you told stakeholders early. <i>"I listed must-haves with the product owner, dropped two nice-to-haves, shipped on time, and delivered the rest the next sprint."</i></p>') +
  qa('Tell me about a time you disagreed with your manager.', '<p>Show that you raised it respectfully with evidence, listened, and then committed to the decision ("disagree and commit") or changed their mind with data.</p>') +
  qa('What is your greatest weakness?', '<p>A real, non-fatal weakness plus what you are doing about it. <i>"I used to say yes to every request and overload myself. Now I write down my priorities each week and agree trade-offs with my lead before taking on more."</i></p>') +
  qa('Tell me about feedback that was hard to hear.', '<p>Name the feedback, how you reacted (listened, asked for examples), what you changed, and how you checked it worked.</p>') +
  qa('Tell me about a time you led without authority.', '<p>Influence through clarity and help: a proposal document, a prototype, pairing with others, measuring results. Not by ordering people around.</p>') +
  qa('How do you learn a new technology quickly?', '<p>Concrete method: official docs and a small project, reading real code, asking an expert, writing notes or a short guide for the team. Give a real example with time scale.</p>') +
  qa('Where do you see yourself in five years?', '<p>Honest growth that fits the company: deeper expertise, more ownership, mentoring others. Avoid "in your job" or "running my own startup".</p>') +
  qa('What are your salary expectations?', '<p>Research the market first. If you can, let them make the first offer: <i>"I would like to learn more about the role first. What range have you budgeted?"</i> If you must give a number, give a researched range whose bottom you would happily accept.</p>') },

{ id: 'questions-to-ask', t: 'Questions to Ask the Interviewer',
  b: '<p>Almost every interview ends with "Do you have any questions?". Always ask two or three. Good questions show interest and help you decide if you want the job.</p>' +
  '<div class="tw"><table><tr><th>Interviewer</th><th>Good questions</th></tr>' +
  '<tr><td>Engineer</td><td>What does a normal week look like? How do you review and deploy code? What was the last production incident and what changed after it? What would you improve about the codebase?</td></tr>' +
  '<tr><td>Hiring manager</td><td>What would success look like in the first 90 days? What are the team\'s biggest challenges this year? How do you support growth and feedback? Why is this role open?</td></tr>' +
  '<tr><td>Senior leader</td><td>Where is the product going in the next two years? How do engineering and product decide priorities? What do you value most in engineers here?</td></tr>' +
  '<tr><td>Recruiter</td><td>What are the next steps and timeline? Is the role remote, hybrid or on-site? What is the salary range?</td></tr></table></div>' +
  '<div class="mistake"><b>Avoid</b><ul><li>"No questions."</li><li>Questions answered on their careers page.</li><li>Only asking about holidays and perks in early rounds.</li></ul></div>' },

{ id: 'offers', t: 'Offers and Negotiation',
  b: '<p>Negotiating is normal and expected. Companies rarely withdraw an offer because a candidate asked politely.</p>' +
  '<ol class="flow"><li><span><b>Thank them</b> and ask for the offer in writing, including base salary, bonus, equity, benefits and start date.</span></li>' +
  '<li><span><b>Do not accept on the call.</b> "Thank you, I am excited. Can I take a couple of days to review it?"</span></li>' +
  '<li><span><b>Compare</b> total yearly value, growth, team, and the work itself, not just base salary.</span></li>' +
  '<li><span><b>Ask with a reason and a number:</b> "Based on market data for this level and my experience with payment systems, I was expecting around X. Is there flexibility?"</span></li>' +
  '<li><span><b>Negotiate more than salary</b> if base is fixed: signing bonus, equity, level, remote days, learning budget, start date.</span></li>' +
  '<li><span><b>Decide and be gracious</b> either way. People move between companies; keep relationships good.</span></li></ol>' +
  '<h3>Check yourself</h3>' +
  qa('The recruiter says the salary is fixed. What else can you negotiate?', '<p>Signing bonus, equity, job level, remote work, learning budget, extra holiday, or start date.</p>') },
  ];
})();
