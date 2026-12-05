/* iq3-js-ts.js: interview questions for the round-4 js and ts lessons (gap-js-ts.js). Generated, so strings are JSON-escaped. */
(function (I) {
function add(id, list) { I[id] = (I[id] || []).concat(list); }
add('js', [
 {
  "q": "What do <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code> and <code>with</code> do, and why were they added?",
  "lv": "beg",
  "top": true,
  "a": "They are copying versions of <code>sort</code>, <code>reverse</code>, <code>splice</code> and index assignment. They return a new array and leave the original unchanged. They were added (ES2023) because mutating shared arrays causes bugs in React, Redux, Angular signals and any code that compares old and new values by reference.",
  "pts": [
   "<code>sort</code>, <code>reverse</code>, <code>splice</code>, <code>push</code>, <code>pop</code>, <code>shift</code>, <code>unshift</code>, <code>fill</code>, <code>copyWithin</code> mutate.",
   "<code>with(i, v)</code> accepts negative indexes.",
   "Numbers still need a compare function: <code>(a, b) =&gt; a - b</code>."
  ],
  "code": {
   "l": "js",
   "c": "const nums = [10, 9, 1];\nconst sorted = nums.toSorted((a, b) => a - b);\nconsole.log(nums, sorted, nums.with(0, 0));\nconsole.log([10, 9, 1].sort()); // [1, 10, 9]: compared as strings"
  },
  "fu": [
   "Why does <code>[10, 9, 1].sort()</code> give <code>[1, 10, 9]</code>?",
   "Without a compare function, items are converted to strings and compared by UTF-16 code units, so \"10\" comes before \"9\"."
  ],
  "bad": "Saying <code>sort</code> returns a sorted copy. It sorts in place and returns the same array.",
  "see": "js-array-methods"
 },
 {
  "q": "Why is <code>\"👍\".length</code> 2, and how do you count characters correctly?",
  "lv": "int",
  "a": "JavaScript strings are sequences of UTF-16 code units. Characters outside the basic plane, like most emoji, take two units (a surrogate pair), and <code>length</code> counts units. <code>[...str].length</code> counts code points, and <code>Intl.Segmenter</code> with <code>granularity: \"grapheme\"</code> counts what users see as characters, including flags and family emoji built from several code points.",
  "pts": [
   "<code>length</code> = code units, <code>[...s]</code> = code points, Segmenter = graphemes.",
   "Cutting with <code>slice</code> can leave a lone surrogate; <code>isWellFormed()</code> / <code>toWellFormed()</code> detect and repair it.",
   "Use <code>normalize(\"NFC\")</code> before comparing text from different sources."
  ],
  "fu": [
   "Two strings look identical but <code>===</code> is false. Why?",
   "They use different Unicode forms, for example \"é\" as one code point vs \"e\" plus a combining accent. Normalize both with <code>normalize(\"NFC\")</code>."
  ],
  "see": "js-string-methods"
 },
 {
  "q": "A regex with the <code>g</code> flag is tested twice on the same string. What does this print, and why?",
  "lv": "int",
  "a": "It prints <code>true</code>, then <code>false</code>. A regex with the <code>g</code> flag is stateful: <code>test</code> starts searching at <code>lastIndex</code> and moves it forward after a match. The second call starts at index 1, finds nothing, and resets <code>lastIndex</code> to 0.",
  "code": {
   "l": "js",
   "c": "const re = /a/g;\nconsole.log(re.test('a'));\nconsole.log(re.test('a'));"
  },
  "pts": [
   "<code>g</code> and <code>y</code> regexes remember <code>lastIndex</code>.",
   "Do not use <code>g</code> with <code>test</code>; use <code>matchAll</code> to get all matches.",
   "Named groups <code>(?&lt;year&gt;\\d{4})</code> and the <code>d</code> flag (indices) make results easier to use."
  ],
  "bad": "Saying it prints true twice because \"the regex is the same\".",
  "see": "js-regex-deep"
 },
 {
  "q": "What does <code>JSON.stringify</code> do with <code>undefined</code>, functions, <code>Date</code>, <code>Map</code> and <code>BigInt</code>?",
  "lv": "int",
  "a": "In objects, <code>undefined</code>, functions and symbols are dropped; in arrays they become <code>null</code>. A <code>Date</code> becomes an ISO string through its <code>toJSON</code> method, and it does not come back as a Date after <code>JSON.parse</code>. A <code>Map</code> or <code>Set</code> becomes <code>{}</code>, so the data is lost. <code>BigInt</code> and circular references throw a <code>TypeError</code>.",
  "pts": [
   "A replacer (function or key array) and <code>toJSON</code> control output.",
   "A reviver in <code>JSON.parse</code> can rebuild Dates.",
   "Large integer IDs above 2⁵³ lose precision: send them as strings.",
   "For deep copies use <code>structuredClone</code>, not the JSON round trip."
  ],
  "code": {
   "l": "js",
   "c": "console.log(JSON.stringify({ a: undefined, f() {}, d: new Date(0), m: new Map([[1, 2]]) }));\nconsole.log(JSON.stringify([undefined, NaN]));"
  },
  "see": "js-json-deep"
 },
 {
  "q": "What is the difference between <code>Number.isNaN</code> and the global <code>isNaN</code>? And how do you check money maths?",
  "lv": "beg",
  "a": "The global <code>isNaN</code> converts its argument to a number first, so <code>isNaN(\"abc\")</code> is true. <code>Number.isNaN</code> does no conversion and is true only for the value <code>NaN</code>. The same applies to <code>isFinite</code> vs <code>Number.isFinite</code>. For money, avoid floating point: store integer cents (or use a decimal library), and format with <code>Intl.NumberFormat</code> at the end.",
  "pts": [
   "<code>0.1 + 0.2 !== 0.3</code> because of binary floating point.",
   "<code>Number.isSafeInteger</code> checks values up to 2⁵³ − 1.",
   "<code>Math.random()</code> is not secure; use <code>crypto.getRandomValues</code> or <code>crypto.randomUUID()</code>."
  ],
  "code": {
   "l": "js",
   "c": "console.log(isNaN('abc'), Number.isNaN('abc'), Number.isNaN(NaN));\nconsole.log(0.1 + 0.2, (10 + 20) / 100);"
  },
  "see": "js-numbers-math"
 },
 {
  "q": "Why do dates show the wrong day for some users, and how do you avoid it?",
  "lv": "int",
  "top": true,
  "a": "A <code>Date</code> is one UTC timestamp, but most getters and formatters use the device's local time zone. A date-only string like <code>\"2026-03-01\"</code> is parsed as UTC midnight, so in the Americas it displays as the previous day. Avoid it by storing instants as UTC ISO strings, keeping date-only values (birthdays, due dates) as plain <code>YYYY-MM-DD</code> strings, and formatting with an explicit <code>timeZone</code>.",
  "pts": [
   "Months are 0-based; <code>getDay</code> is the weekday, <code>getDate</code> the day of month.",
   "Setters overflow (Jan 31 + 1 month = March 3) and mutate the object.",
   "Adding 24 hours is not always one day because of DST.",
   "Temporal (<code>PlainDate</code>, <code>ZonedDateTime</code>) fixes most of this; it still needs a polyfill in some browsers."
  ],
  "fu": [
   "How do you add one month safely?",
   "Copy the date, set the month, and clamp to the last day of the target month if the day overflowed, or use Temporal's <code>PlainDate.add({ months: 1 })</code>, which clamps for you."
  ],
  "see": "js-dates-deep"
 },
 {
  "q": "How would you show \"3 minutes ago\", \"€1.2K\" and \"Ana, Ben and Cy\" in many languages without a big library?",
  "lv": "int",
  "a": "Use the built-in <code>Intl</code> formatters: <code>Intl.RelativeTimeFormat</code> for \"3 minutes ago\", <code>Intl.NumberFormat</code> with <code>notation: \"compact\"</code> and a currency for \"€1.2K\", and <code>Intl.ListFormat</code> for the list. They use the browser's locale data, so they are correct for each language. Create each formatter once and reuse it, because construction is relatively expensive.",
  "pts": [
   "<code>Intl.PluralRules</code> picks plural and ordinal forms (1st, 2nd).",
   "<code>Intl.Collator</code> sorts names correctly; <code>numeric: true</code> puts \"item 2\" before \"item 10\".",
   "<code>Intl.Segmenter</code> splits words and graphemes.",
   "Always pass <code>timeZone</code> when formatting dates on a server."
  ],
  "see": "js-intl-deep"
 },
 {
  "q": "What is the difference between <code>Object.freeze</code>, <code>Object.seal</code> and <code>Object.preventExtensions</code>?",
  "lv": "int",
  "a": "<code>preventExtensions</code> blocks adding new properties. <code>seal</code> also blocks deleting them and makes them non-configurable. <code>freeze</code> also makes values read-only. All three are shallow: nested objects can still change. Breaking the rules throws a <code>TypeError</code> in strict mode and fails silently otherwise.",
  "pts": [
   "Check with <code>isExtensible</code>, <code>isSealed</code>, <code>isFrozen</code>.",
   "Deep freeze needs recursion.",
   "Use <code>Object.hasOwn</code> to check own properties; <code>in</code> includes the prototype chain."
  ],
  "code": {
   "l": "js",
   "c": "const cfg = Object.freeze({ port: 80, db: { host: 'a' } });\ncfg.port = 1;          // ignored (throws in strict mode)\ncfg.db.host = 'b';     // allowed: freeze is shallow\nconsole.log(cfg.port, cfg.db.host, Object.isFrozen(cfg));"
  },
  "see": "js-objects-static"
 },
 {
  "q": "What are the new Set methods like <code>union</code> and <code>difference</code>, and what can you pass to them?",
  "lv": "beg",
  "a": "Since 2024, sets have <code>union</code>, <code>intersection</code>, <code>difference</code> and <code>symmetricDifference</code>, which return new sets, and <code>isSubsetOf</code>, <code>isSupersetOf</code> and <code>isDisjointFrom</code>, which return booleans. The argument must be set-like: an object with <code>size</code>, <code>has</code> and <code>keys</code>, such as a Set or a Map. Arrays are not accepted; wrap them in <code>new Set()</code>.",
  "pts": [
   "They never change the original sets.",
   "Baseline 2024 (newly available): polyfill for older browsers.",
   "<code>Map.groupBy</code> and <code>Object.groupBy</code> group items without reduce."
  ],
  "code": {
   "l": "js",
   "c": "const required = new Set(['editor', 'billing']);\nconst has = new Set(['editor', 'viewer']);\nconsole.log(required.isSubsetOf(has), [...required.difference(has)]);"
  },
  "see": "js-collections-deep"
 },
 {
  "q": "What are <code>WeakRef</code> and <code>FinalizationRegistry</code>, and why should you rarely use them?",
  "lv": "adv",
  "a": "A <code>WeakRef</code> holds a reference that does not keep its target alive; <code>deref()</code> returns the object or <code>undefined</code> once it has been collected. A <code>FinalizationRegistry</code> calls a callback some time after a registered object is collected. They are rarely the right tool because garbage collection timing is unpredictable and differs between engines; callbacks may run late or never. Most memory leaks are fixed by removing references (listeners, timers, global maps) instead.",
  "pts": [
   "Good use: a cache of large, re-creatable objects.",
   "Never use finalizers for important cleanup like saving data.",
   "Weak keys must be objects or non-registered symbols.",
   "Find leaks with heap snapshot comparison and the retainers path."
  ],
  "see": "js-weakref-finalization"
 },
 {
  "q": "What do a generator's <code>next(value)</code>, <code>return()</code> and <code>throw()</code> do?",
  "lv": "int",
  "a": "<code>next(value)</code> resumes the generator, and <code>value</code> becomes the result of the paused <code>yield</code> expression, so data can flow in both directions. <code>return(value)</code> finishes the generator early; its <code>finally</code> blocks still run, which is what <code>for...of</code> does when you <code>break</code>. <code>throw(err)</code> raises the error at the paused <code>yield</code>, where the generator can catch it.",
  "pts": [
   "The value passed to the first <code>next()</code> is ignored.",
   "<code>yield*</code> delegates to another iterable and returns its return value.",
   "Async generators have the same methods, returning promises."
  ],
  "code": {
   "l": "js",
   "c": "function* chat() {\n  const name = yield 'Name?';\n  return 'Hi ' + name;\n}\nconst g = chat();\nconsole.log(g.next().value, g.next('Mei').value);"
  },
  "see": "js-generators-deep"
 },
 {
  "q": "What are iterator helpers, and how are they different from array methods?",
  "lv": "int",
  "a": "Iterator helpers (ES2025) add <code>map</code>, <code>filter</code>, <code>take</code>, <code>drop</code>, <code>flatMap</code>, <code>reduce</code>, <code>toArray</code>, <code>some</code>, <code>every</code>, <code>find</code> and <code>forEach</code> to every built-in iterator. Unlike array methods, they are lazy: each value is processed only when the next step pulls it, so they work on huge or infinite sequences without building intermediate arrays. Iterators are single-use: once consumed, they are empty.",
  "pts": [
   "<code>Iterator.from(x)</code> wraps any iterable or iterator-like object.",
   "Works on <code>map.entries()</code>, generators, <code>matchAll</code> results.",
   "Not available on async iterators yet."
  ],
  "code": {
   "l": "js",
   "c": "function* naturals() { let n = 1; while (true) yield n++; }\nconsole.log(naturals().filter((n) => n % 2 === 0).map((n) => n * n).take(3).toArray());"
  },
  "see": "js-iterator-helpers"
 },
 {
  "q": "What is the difference between <code>Symbol()</code> and <code>Symbol.for()</code>? Name some well-known symbols.",
  "lv": "adv",
  "a": "<code>Symbol(\"x\")</code> creates a new unique symbol every time. <code>Symbol.for(\"x\")</code> looks up a global registry, so the same key always returns the same symbol, even across modules and iframes; <code>Symbol.keyFor</code> reads the key back. Well-known symbols are hooks into the language: <code>Symbol.iterator</code> for <code>for...of</code>, <code>Symbol.asyncIterator</code>, <code>Symbol.toPrimitive</code> for conversions, <code>Symbol.toStringTag</code> for <code>Object.prototype.toString</code>, and <code>Symbol.hasInstance</code> for <code>instanceof</code>.",
  "pts": [
   "Symbol keys are skipped by <code>Object.keys</code> and JSON, but are not private.",
   "React uses <code>Symbol.for</code> to mark elements so JSON cannot fake them.",
   "<code>Symbol.dispose</code> is used by <code>using</code> declarations."
  ],
  "see": "js-symbols-wellknown"
 },
 {
  "q": "Why should a Proxy <code>get</code> trap use <code>Reflect.get(target, key, receiver)</code>? What breaks when you proxy a <code>Map</code>?",
  "lv": "adv",
  "a": "Forwarding with <code>Reflect.get</code> and the receiver keeps <code>this</code> pointing at the proxy when the property is a getter, so reads inside the getter are also intercepted; <code>target[key]</code> would bypass the proxy. A Map stores its data in internal slots, so calling <code>proxy.get(k)</code> runs <code>Map.prototype.get</code> with the proxy as <code>this</code>, and it throws a TypeError. The fix is to bind methods to the real target in the trap.",
  "pts": [
   "There are 13 traps, each matching a Reflect method.",
   "Invariants stop traps from lying about non-configurable properties.",
   "<code>Proxy.revocable</code> gives access you can take back.",
   "Class <code>#private</code> fields have the same internal-slot problem."
  ],
  "see": "js-proxy-reflect-deep"
 },
 {
  "q": "What are <code>Promise.withResolvers</code> and <code>Promise.try</code> for?",
  "lv": "int",
  "a": "<code>Promise.withResolvers()</code> returns <code>{ promise, resolve, reject }</code>, so you can settle a promise from outside its constructor, for example from an event listener or a queue. <code>Promise.try(fn, ...args)</code> calls <code>fn</code> right away and always returns a promise: a synchronous <code>throw</code> becomes a rejection and a plain value is wrapped. It lets one <code>.catch</code> handle code that may be sync or async.",
  "pts": [
   "withResolvers is Baseline 2024; Promise.try is newly available (2025).",
   "<code>finally</code> receives no value and passes the original result through.",
   "Each <code>then</code> returns a new promise; forgetting to return breaks the chain."
  ],
  "code": {
   "l": "js",
   "c": "const { promise, resolve } = Promise.withResolvers();\nsetTimeout(() => resolve('done'), 10);\npromise.then((v) => console.log(v));\nconsole.log('waiting...');"
  },
  "see": "js-promise-statics"
 },
 {
  "q": "Which JavaScript error types do you know, and how do you keep the original error when you rethrow?",
  "lv": "beg",
  "top": true,
  "a": "The built-in types are <code>Error</code>, <code>TypeError</code> (wrong type, like calling undefined), <code>RangeError</code> (number out of range, stack overflow), <code>ReferenceError</code> (unknown variable), <code>SyntaxError</code> (bad code or JSON), <code>URIError</code>, the historic <code>EvalError</code>, and <code>AggregateError</code> for several errors at once. To keep the original, pass it as <code>cause</code>: <code>throw new OrderError(\"Could not load order\", { cause: err })</code>.",
  "pts": [
   "Always throw Error objects, not strings: only they have a stack.",
   "<code>finally</code> always runs; never <code>return</code> from it.",
   "Custom errors extend Error and set <code>name</code>.",
   "try/catch does not catch errors thrown later in callbacks."
  ],
  "code": {
   "l": "js",
   "c": "try {\n  try { JSON.parse('{bad'); }\n  catch (err) { throw new Error('Config is invalid', { cause: err }); }\n} catch (e) {\n  console.log(e.message, '<-', e.cause.name);\n}"
  },
  "see": "js-errors-deep"
 },
 {
  "q": "What is the difference between <code>call</code>, <code>apply</code> and <code>bind</code>? What is an IIFE?",
  "lv": "beg",
  "a": "<code>call</code> and <code>apply</code> call a function immediately with a chosen <code>this</code>; <code>call</code> takes arguments one by one and <code>apply</code> takes them as an array. <code>bind</code> does not call the function; it returns a new function with <code>this</code> (and optionally some arguments) fixed. An IIFE is a function expression that runs immediately, <code>(function () { ... })()</code>, used before modules to keep variables private.",
  "pts": [
   "Borrowing: <code>Array.prototype.map.call(\"abc\", fn)</code>.",
   "Arrow functions ignore <code>call</code>/<code>apply</code>/<code>bind</code> for <code>this</code>.",
   "Default parameters apply only for <code>undefined</code>, not <code>null</code>."
  ],
  "code": {
   "l": "js",
   "c": "function hi(greeting) { return greeting + ', ' + this.name; }\nconst ana = { name: 'Ana' };\nconsole.log(hi.call(ana, 'Hi'), hi.apply(ana, ['Hey']), hi.bind(ana)('Yo'));"
  },
  "see": "js-functions-deep"
 },
 {
  "q": "What is the temporal dead zone?",
  "lv": "beg",
  "a": "It is the time between the start of a block and the line where a <code>let</code>, <code>const</code> or <code>class</code> is declared. The name is hoisted (the engine knows it exists), but it is not initialised, so reading it throws a <code>ReferenceError</code>. <code>var</code> has no TDZ: it is initialised to <code>undefined</code>, which hides bugs.",
  "pts": [
   "let/const are block-scoped; var is function-scoped.",
   "Scope is lexical: decided by where code is written.",
   "const stops re-assignment, not mutation."
  ],
  "code": {
   "l": "js",
   "c": "try { console.log(x); let x = 1; }\ncatch (e) { console.log(e.name); }\nconsole.log(typeof y); var y = 2;"
  },
  "see": "js-variables-deep"
 },
 {
  "q": "What do <code>??=</code>, <code>||=</code> and <code>&amp;&amp;=</code> do? Give an example where <code>||=</code> is a bug.",
  "lv": "int",
  "a": "They are logical assignment operators: assign only if needed. <code>a ??= b</code> assigns when <code>a</code> is <code>null</code> or <code>undefined</code>; <code>a ||= b</code> when <code>a</code> is falsy; <code>a &amp;&amp;= b</code> when <code>a</code> is truthy. The right side is not even evaluated otherwise. <code>opts.timeout ||= 5000</code> is a bug when 0 is a valid timeout, because 0 is falsy; use <code>??=</code>.",
  "pts": [
   "All arithmetic and bitwise operators also have assignment forms (<code>**=</code>, <code>&lt;&lt;=</code>, <code>&gt;&gt;&gt;=</code>...).",
   "<code>%</code> keeps the sign of the left operand.",
   "<code>-2 ** 2</code> is a SyntaxError."
  ],
  "code": {
   "l": "js",
   "c": "const opts = { timeout: 0 };\nconst a = { ...opts }; a.timeout ||= 5000;\nconst b = { ...opts }; b.timeout ??= 5000;\nconsole.log(a.timeout, b.timeout);"
  },
  "see": "js-operators-deep"
 },
 {
  "q": "How do you break out of two nested loops at once?",
  "lv": "beg",
  "a": "Put a label on the outer loop and use <code>break label</code>. That exits the labelled loop directly. <code>continue label</code> jumps to the next turn of the outer loop. Often a cleaner alternative is to move the loops into a function and <code>return</code> when you find what you need.",
  "code": {
   "l": "js",
   "c": "const grid = [[1, 2], [3, 4]];\nlet found;\nouter: for (const row of grid) {\n  for (const v of row) {\n    if (v === 3) { found = v; break outer; }\n  }\n}\nconsole.log(found);"
  },
  "pts": [
   "<code>switch</code> cases fall through without <code>break</code>.",
   "<code>for...in</code> visits inherited keys; prefer <code>for...of</code> or <code>Object.entries</code>.",
   "A newline after <code>return</code> returns undefined (ASI)."
  ],
  "see": "js-statements-deep"
 },
 {
  "q": "What is the difference between <code>encodeURI</code> and <code>encodeURIComponent</code>? Why avoid <code>eval</code>?",
  "lv": "beg",
  "a": "<code>encodeURIComponent</code> encodes everything that has meaning in a URL, including <code>&amp;</code>, <code>=</code>, <code>/</code> and <code>?</code>, so it is right for one value, like a query parameter. <code>encodeURI</code> leaves those characters alone and is meant for a whole URL. Even better, build URLs with <code>URL</code> and <code>URLSearchParams</code>. <code>eval</code> runs a string as code: it opens the door to injection attacks, is blocked by strict Content Security Policies, and makes code slower.",
  "pts": [
   "Decoding bad input throws <code>URIError</code>.",
   "Use <code>JSON.parse</code> for data, never eval.",
   "<code>globalThis</code> is the global object in every environment."
  ],
  "see": "js-globals-uri"
 },
 {
  "q": "What is the difference between <code>subarray</code> and <code>slice</code> on a typed array? What is endianness?",
  "lv": "adv",
  "a": "<code>subarray</code> creates a new view on the same memory, so writes show up in both; <code>slice</code> copies the bytes. Endianness is the byte order of multi-byte numbers: big-endian puts the most significant byte first (network protocols), little-endian puts it last (most CPUs). Typed arrays use the CPU order; <code>DataView</code> lets you choose per read or write.",
  "pts": [
   "<code>Uint8ClampedArray</code> clamps, other integer arrays wrap around.",
   "<code>transfer()</code> moves a buffer and detaches the old one.",
   "Resizable ArrayBuffers and <code>Uint8Array.toBase64</code> are newly available."
  ],
  "code": {
   "l": "js",
   "c": "const a = new Uint8Array([1, 2, 3]);\nconst view = a.subarray(0, 2), copy = a.slice(0, 2);\nview[0] = 9; copy[1] = 7;\nconsole.log(a);"
  },
  "see": "js-typed-arrays-deep"
 },
 {
  "q": "Why do you need <code>Atomics</code> with a <code>SharedArrayBuffer</code>, and what does a page need to use it?",
  "lv": "adv",
  "a": "Several threads can read and write a SharedArrayBuffer at the same time. A plain <code>count[0]++</code> is a read, an add and a write, so two threads can both read 5 and both write 6, losing an update. <code>Atomics.add</code>, <code>compareExchange</code> and friends do these steps as one indivisible operation, and <code>wait</code>/<code>notify</code> let threads sleep and wake. In browsers the page must be cross-origin isolated with the COOP <code>same-origin</code> and COEP <code>require-corp</code> (or <code>credentialless</code>) headers.",
  "pts": [
   "Check <code>crossOriginIsolated</code> at runtime.",
   "<code>Atomics.wait</code> is not allowed on the main thread; use <code>waitAsync</code>.",
   "Most apps should prefer message passing between workers."
  ],
  "see": "js-atomics-shared"
 },
 {
  "q": "How do you debug a bug that only happens for one specific record?",
  "lv": "int",
  "a": "Set a conditional breakpoint in DevTools on the line that handles the record, with a condition like <code>order.id === 42</code>. Execution pauses only for that record, and you can inspect the scope and the call stack to see how the bad state was created. Logpoints let you print values without editing the code, and \"pause on exceptions\" stops exactly where an error is thrown.",
  "pts": [
   "<code>debugger;</code> statements also pause, but must not be committed.",
   "<code>console.table</code>, <code>console.trace</code> and <code>console.time</code> are more useful than plain logs.",
   "Performance panel for slow code, Memory panel heap snapshots for leaks.",
   "Node: <code>node --inspect</code> and chrome://inspect."
  ],
  "bad": "Only adding more <code>console.log</code> lines and re-deploying.",
  "see": "js-debugging"
 },
 {
  "q": "What are TC39 stages and Baseline, and how do you decide whether you can use a new JavaScript feature?",
  "lv": "beg",
  "a": "TC39 is the committee that evolves ECMAScript. Proposals move through stages; at stage 3 browsers implement them, and at stage 4 they join the next yearly edition (ES2025, ES2026). But being in the spec does not mean your users have it. Baseline, shown on MDN, tells you whether a feature works in all major browsers: \"newly available\" means the latest versions, \"widely available\" means for at least 30 months. Check Baseline against your browser support list, and use feature detection or a polyfill when needed.",
  "pts": [
   "ES2015 (ES6) was the big update: let/const, classes, modules, promises.",
   "Do not ship stage 2 proposals.",
   "Node support: check node.green or release notes."
  ],
  "see": "js-history-versions"
 },
 {
  "q": "What problem do <code>using</code> declarations solve, and can you use them today?",
  "lv": "adv",
  "a": "They solve resource cleanup. A <code>using</code> variable has its <code>[Symbol.dispose]()</code> method called automatically when the block ends, even after an error, like a <code>try/finally</code> you cannot forget; <code>await using</code> does the same with <code>[Symbol.asyncDispose]()</code>. Several resources are disposed in reverse order. In late 2026 they are not yet in every major browser, so use them through TypeScript (5.2+) or Babel, or only in runtimes that support them, such as recent Node.",
  "pts": [
   "<code>DisposableStack</code> collects cleanups by hand.",
   "A failing cleanup produces a <code>SuppressedError</code> that keeps both errors.",
   "Temporal is the other big \"coming\" feature: immutable, time-zone-aware dates."
  ],
  "see": "js-coming-next"
 }
]);
add('ts', [
 {
  "q": "How do you run TypeScript code, and who checks the types?",
  "lv": "beg",
  "top": true,
  "a": "Only the TypeScript compiler, <code>tsc</code>, checks types. Most tools that run or bundle TypeScript (Node's built-in type stripping, tsx, esbuild, SWC, Vite) only remove the types and do not check them. So a typical project runs code with a fast tool and runs <code>tsc --noEmit</code> in the editor and in CI.",
  "pts": [
   "Node 22.18+/24 can run <code>.ts</code> files directly if they use only erasable syntax (no enums, namespaces or parameter properties).",
   "<code>erasableSyntaxOnly</code> makes the compiler enforce that.",
   "TypeScript 7 is the native (Go) compiler, about 10x faster, and removed old options like <code>target: \"es5\"</code> and <code>baseUrl</code>."
  ],
  "bad": "Saying \"the Vite build would fail on a type error\". It does not check types.",
  "see": "ts-running-ts"
 },
 {
  "q": "What happens when you combine two object types with <code>&amp;</code> and they have the same property with different types?",
  "lv": "int",
  "a": "The property type becomes the intersection of both, which for conflicting primitives like <code>string &amp; number</code> is <code>never</code>, so no value can satisfy it. TypeScript does not report an error at the intersection itself. With <code>interface B extends A</code>, the same conflict is reported immediately, which is one reason to prefer <code>extends</code> for object shapes.",
  "pts": [
   "Union (<code>|</code>) means one or the other; intersection (<code>&amp;</code>) means both at once.",
   "Only interfaces merge across declarations.",
   "type aliases are needed for unions, tuples and computed types."
  ],
  "code": {
   "l": "ts",
   "c": "type A = { id: string };\ntype B = { id: number };\ntype C = A & B;          // id: never\n\ninterface D extends A { id: number }   // error right here"
  },
  "see": "ts-types-vs-interfaces"
 },
 {
  "q": "What is the difference between <code>as</code>, the non-null assertion <code>!</code>, and a type guard?",
  "lv": "int",
  "a": "A type guard (<code>typeof</code>, <code>in</code>, <code>instanceof</code>, or a function returning <code>x is T</code>) is real runtime code, and TypeScript narrows the type based on its result. <code>as</code> and <code>!</code> are only instructions to the compiler: <code>as T</code> says \"treat this as T\" and <code>!</code> says \"this is not null or undefined\". Neither checks anything at runtime, so if you are wrong, the program crashes later.",
  "pts": [
   "Truthiness checks drop <code>0</code> and <code>\"\"</code>: check <code>!== undefined</code> when those are valid.",
   "Since TypeScript 5.5, simple <code>filter</code> callbacks infer type predicates.",
   "<code>as unknown as T</code> is a red flag in review."
  ],
  "see": "ts-narrowing-deep"
 },
 {
  "q": "How do you type a function that also has properties, or a parameter that must be a class?",
  "lv": "adv",
  "a": "Use an interface with a call signature and properties, a hybrid type: <code>interface Counter { (): number; count: number }</code>. For a class, use a construct signature: <code>new (...args: any[]) =&gt; T</code>, or <code>abstract new (...)</code> to also accept abstract classes. <code>InstanceType</code> and <code>ConstructorParameters</code> read types back from such a constructor type.",
  "pts": [
   "Overloads: several signatures, one implementation that callers cannot see.",
   "Constructors can be overloaded the same way; static factory methods are often cleaner.",
   "Mark overriding methods with <code>override</code> and enable <code>noImplicitOverride</code>."
  ],
  "code": {
   "l": "ts",
   "c": "interface Plugin { name: string }\ntype PluginClass = new (config: object) => Plugin;\n\nfunction register(Cls: PluginClass) {\n  const p = new Cls({});\n  return p.name;\n}"
  },
  "see": "ts-callable-types"
 },
 {
  "q": "Why do many teams avoid TypeScript enums, and what do they use instead?",
  "lv": "int",
  "a": "Enums generate runtime JavaScript, unlike almost all other TypeScript syntax. That means they do not work with Node's type stripping or <code>erasableSyntaxOnly</code>, <code>const enum</code> breaks with per-file compilers like esbuild and Babel, numeric enums add reverse-mapping keys, and string enums do not accept plain strings from JSON. Most teams use a union of string literals, or an <code>as const</code> object plus a derived union type when they need the values at runtime.",
  "pts": [
   "<code>type Status = (typeof Status)[keyof typeof Status]</code> derives the union.",
   "Numeric enums in payloads are hard to read and break if members are reordered.",
   "Existing enum code is fine; just do not use const enum in libraries."
  ],
  "code": {
   "l": "ts",
   "c": "const Status = { Active: 'active', Banned: 'banned' } as const;\ntype Status = (typeof Status)[keyof typeof Status];  // 'active' | 'banned'\n\nfunction ban(s: Status) {}\nban(Status.Banned);\nban('banned');   // plain strings from JSON also work"
  },
  "see": "ts-enums-alternatives"
 },
 {
  "q": "What is the difference between a type annotation, <code>as</code> and <code>satisfies</code>?",
  "lv": "int",
  "top": true,
  "a": "An annotation (<code>const x: T = value</code>) checks the value and then gives the variable the wider type <code>T</code>, so exact keys and literal values are lost. <code>as T</code> hardly checks anything and also gives type <code>T</code>. <code>satisfies T</code> checks the value against <code>T</code> but keeps the precise inferred type, so you get both validation and exact autocomplete. It is ideal for config objects and lookup tables.",
  "pts": [
   "<code>as const</code> makes literals readonly and narrow; combine: <code>as const satisfies T</code>.",
   "<code>const</code> type parameters infer literal types in generic functions.",
   "<code>NoInfer&lt;T&gt;</code> stops a parameter from widening a type parameter."
  ],
  "code": {
   "l": "ts",
   "c": "type Route = { path: string };\nconst routes = {\n  home: { path: '/' },\n  admin: { path: '/admin' },\n} satisfies Record<string, Route>;\n\nroutes.admin.path;   // ok, exact key known\n// routes.typo       // error"
  },
  "see": "ts-satisfies-const"
 },
 {
  "q": "How are <code>Exclude</code> and <code>Extract</code> implemented, and when would you use <code>Parameters</code> and <code>InstanceType</code>?",
  "lv": "int",
  "a": "<code>Exclude&lt;T, U&gt;</code> is <code>T extends U ? never : T</code> and <code>Extract</code> is the reverse. Because conditional types distribute over unions, the check runs for each member, and members that become <code>never</code> vanish. <code>Parameters&lt;typeof fn&gt;</code> gives a function's parameter tuple, useful for wrappers like retry or logging helpers; <code>InstanceType&lt;typeof Cls&gt;</code> gives the instance type of a class, useful in factories that receive a class.",
  "pts": [
   "Utility types take types: use <code>typeof fn</code>, not <code>fn</code>.",
   "Combine <code>Awaited</code> with <code>ReturnType</code> for async functions.",
   "<code>Omit</code> does not check that keys exist."
  ],
  "see": "ts-utility-deep"
 },
 {
  "q": "Write a mapped type that removes all function properties from a type.",
  "lv": "adv",
  "a": "Use key remapping with <code>as</code>: map over <code>keyof T</code> and remap each key to <code>never</code> when its value is a function, because a key mapped to <code>never</code> is dropped. This keeps the original optional and readonly modifiers, since it is a homomorphic mapped type.",
  "code": {
   "l": "ts",
   "c": "type DataOnly<T> = {\n  [K in keyof T as T[K] extends (...args: any[]) => any ? never : K]: T[K];\n};\n\nclass User { name = ''; age = 0; greet() { return 'hi'; } }\ntype UserData = DataOnly<User>;   // { name: string; age: number }"
  },
  "pts": [
   "<code>-readonly</code> and <code>-?</code> remove modifiers.",
   "<code>infer</code> extracts types inside conditional types.",
   "Recursive types (DeepPartial, Json) have depth limits."
  ],
  "fu": [
   "How do you stop a conditional type from distributing over a union?",
   "Wrap both sides in a tuple: <code>[T] extends [U] ? X : Y</code>."
  ],
  "see": "ts-mapped-conditional-deep"
 },
 {
  "q": "What are template literal types? Give a real use.",
  "lv": "adv",
  "a": "They build or match string literal types with backtick syntax at the type level, for example <code>`on${Capitalize&lt;Event&gt;}`</code>. Unions inside them produce every combination. With <code>infer</code> they can also parse strings: routers use them to read <code>\":userId\"</code> parameters out of a path like <code>\"/users/:userId\"</code>, so a missing or misspelled parameter becomes a compile error.",
  "pts": [
   "Intrinsic helpers: <code>Uppercase</code>, <code>Lowercase</code>, <code>Capitalize</code>, <code>Uncapitalize</code>.",
   "Patterns like <code>`${number}px`</code> restrict string shapes.",
   "Large cross products slow the compiler."
  ],
  "code": {
   "l": "ts",
   "c": "type Params<P extends string> =\n  P extends `${string}:${infer N}/${infer Rest}` ? N | Params<`/${Rest}`>\n  : P extends `${string}:${infer N}` ? N : never;\n\ntype R = Params<'/users/:userId/posts/:postId'>;  // 'userId' | 'postId'"
  },
  "see": "ts-template-literal-types"
 },
 {
  "q": "What are covariance and contravariance, and what does <code>strictFunctionTypes</code> change?",
  "lv": "adv",
  "a": "Covariance means a type follows its parameter: if Cat is an Animal, a function returning Cat can be used where a function returning Animal is expected. Contravariance reverses it for inputs: a handler that accepts any Animal can be used where a Cat handler is expected, but not the other way. With <code>strictFunctionTypes</code>, parameters of function-typed properties are checked contravariantly; method-syntax parameters stay bivariant for compatibility. TypeScript 4.7+ also lets you declare variance with <code>in</code> and <code>out</code> on type parameters.",
  "pts": [
   "Structural typing: compatible shape, not name, decides assignability.",
   "Excess property checks apply only to fresh object literals.",
   "Arrays are covariant (unsound); prefer readonly parameters."
  ],
  "code": {
   "l": "ts",
   "c": "interface Producer<out T> { get(): T }\ninterface Consumer<in T> { accept(v: T): void }"
  },
  "see": "ts-type-compat-variance"
 },
 {
  "q": "How does a standard (TC39) decorator look, and how is it different from Angular/NestJS decorators?",
  "lv": "adv",
  "a": "A standard decorator is a function <code>(value, context)</code>: <code>value</code> is the class, method, getter, setter or accessor being decorated, and <code>context</code> has <code>kind</code>, <code>name</code>, <code>static</code>, <code>private</code>, <code>addInitializer</code> and <code>metadata</code>. It may return a replacement. Angular and NestJS use legacy <code>experimentalDecorators</code>, which receive <code>(target, key, descriptor)</code>, support parameter decorators and can emit type metadata for dependency injection. The standard has no parameter decorators.",
  "pts": [
   "<code>accessor</code> fields let decorators intercept get and set.",
   "<code>context.metadata</code> becomes <code>Class[Symbol.metadata]</code>.",
   "Do not mix the two systems in one project."
  ],
  "code": {
   "l": "ts",
   "c": "function logged(fn: Function, ctx: ClassMethodDecoratorContext) {\n  return function (this: unknown, ...args: unknown[]) {\n    console.log('call', String(ctx.name));\n    return fn.apply(this, args);\n  };\n}\nclass Cart { @logged add(item: string) {} }"
  },
  "see": "ts-decorators-standard"
 },
 {
  "q": "How do you add a property to <code>window</code>, or types for an untyped package or for <code>.svg</code> imports?",
  "lv": "int",
  "a": "Use ambient declarations in a <code>.d.ts</code> file. For <code>window</code>, write <code>declare global { interface Window { analytics: Analytics } }</code> inside a file that is a module (add <code>export {}</code>). For an untyped package, write <code>declare module \"pkg\" { ... }</code> in a non-module file. For assets, use wildcard modules such as <code>declare module \"*.svg\" { const url: string; export default url }</code>.",
  "pts": [
   "The same <code>declare module</code> block declares in a script file but augments in a module file.",
   "Triple-slash <code>/// &lt;reference types=\"vite/client\" /&gt;</code> includes a package's types.",
   "Make sure tsconfig <code>include</code> covers the file."
  ],
  "see": "ts-ambient-declarations"
 },
 {
  "q": "How would you add type checking to a JavaScript project without converting it to TypeScript?",
  "lv": "int",
  "a": "Install TypeScript, set <code>allowJs</code> and <code>checkJs</code> (or add <code>// @ts-check</code> to selected files), and describe types with JSDoc comments like <code>@param {Order[]} orders</code>, <code>@typedef</code> and <code>@template</code>. Run <code>tsc --noEmit</code> in CI. You get real type errors in plain <code>.js</code> files, and you can later rename files to <code>.ts</code> one by one, starting with leaf modules.",
  "pts": [
   "Prefer <code>@ts-expect-error</code> over <code>@ts-ignore</code>: it fails when the error disappears.",
   "Libraries can generate <code>.d.ts</code> from JSDoc-typed JS.",
   "Track the number of <code>any</code> and suppressions during a migration."
  ],
  "see": "ts-ts-js-interop"
 },
 {
  "q": "What are project references, and what does <code>isolatedDeclarations</code> give you?",
  "lv": "adv",
  "a": "Project references split a large code base into several TypeScript projects. Each referenced project has <code>composite: true</code> and emits declaration files; dependent projects read those <code>.d.ts</code> files instead of re-checking the source, and <code>tsc -b</code> builds projects in order and skips those that are up to date. <code>isolatedDeclarations</code> requires explicit types on exports that are not obvious, so declaration files can be produced file by file, in parallel and by fast non-tsc tools.",
  "pts": [
   "A solution tsconfig lists projects with <code>files: []</code>.",
   "Cache <code>.tsbuildinfo</code> in CI for incremental builds.",
   "Use <code>--extendedDiagnostics</code> and <code>--generateTrace</code> to find slow types."
  ],
  "see": "ts-project-references"
 }
]);
})(window.SCHOOL_INTERVIEW = window.SCHOOL_INTERVIEW || {});
