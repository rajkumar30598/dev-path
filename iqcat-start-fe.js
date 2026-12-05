/* iqcat-start-fe.js: interview question categories for basics, setup, workflow, cs-basics, dsa, ai-llm, html, css, js, web, ts. */
(function (C) {
C.basics = {
  cats: [
    ['How Apps Work', ['big-picture', 'code']],
    ['Files, Terminal and Editor', ['files', 'terminal', 'keys', 'editor']],
    ['Debugging and Getting Help', ['errors']],
  ],
  q: {
    'At a basic level, what happens when you type a URL': 'How Apps Work',
    'What is an API?': 'How Apps Work',
    'A page loads slowly. How would you find out whether': 'Debugging and Getting Help',
  },
  sc: {
    'It is your first day. You clone the project': 'team',
    'Several users report that the website is': 'incident',
    'A product manager asks why adding': 'team',
    'Your app runs on one server with one database': 'performance',
    'Your builds suddenly fail with': 'incident',
  },
};

C.setup = {
  cats: [
    ['Node, Packages and Environment', ['what']],
    ['Installing on Mac and Windows', ['mac', 'windows']],
    ['Git Setup and Secrets', ['git-config']],
    ['Checking and Troubleshooting', ['verify']],
  ],
  q: {},
  sc: {
    'You installed Node with nvm, but in a new terminal': 'incident',
    'You notice an AWS key in a commit you pushed': 'security',
    'Half the team uses Mac, half uses Windows': 'incident',
    'After installing a new library, npm install works': 'incident',
    'Your company laptop is behind a corporate proxy': 'incident',
  },
};

C.workflow = {
  cats: [
    ['Tickets, Estimates and Teamwork', ['ticket']],
    ['Coding, Testing and Committing', ['branch', 'test', 'commit']],
    ['Pull Requests and Code Review', ['pr']],
    ['Releasing and Production', ['release']],
  ],
  q: {
    'You are stuck on a task. When and how do you ask': 'Tickets, Estimates and Teamwork',
    'A bug you shipped is breaking production': 'Releasing and Production',
  },
  sc: {
    'QA reopens your ticket for the third time': 'incident',
    'A senior reviewer blocks your pull request': 'team',
    'You are halfway through a two-day ticket': 'team',
    'CI is red on the main branch': 'incident',
    'Friday 5 pm: your feature is merged': 'team',
  },
};

C['cs-basics'] = {
  cats: [
    ['Bits, Bytes and Numbers', ['binary', 'number-systems', 'floats']],
    ['Hardware and Operating Systems', ['cpu-memory', 'os', 'abstraction']],
    ['Concurrency and Race Conditions', ['concurrency']],
    ['Networking and Latency', ['network-layers', 'latency']],
    ['Compilers and Memory', ['compilers', 'memory-model']],
    ['Text Encoding and Time', ['unicode', 'time']],
    ['Hashing and Encryption', ['hashing-crypto']],
  ],
  q: {},
  sc: {
    'A Node.js API server shows CPU at 100%': 'performance',
    'Users in one country report that their daily report': 'incident',
    'A video call feature works in the office': 'incident',
    'An order total on an invoice is off by one cent': 'incident',
    'A security scanner flags that your app stores': 'security',
  },
};

C.dsa = {
  cats: [
    ['Big-O and Problem Solving', ['big-o', 'interview-method']],
    ['Arrays, Strings and Hashing', ['arrays-strings', 'hash', 'two-pointers']],
    ['Stacks, Queues and Linked Lists', ['stack-queue', 'linked-lists', 'lru']],
    ['Trees, Heaps and Tries', ['trees', 'heap', 'trie']],
    ['Graphs', ['graphs', 'topo-sort', 'dijkstra', 'union-find']],
    ['Sorting and Searching', ['sorting-searching', 'binary-search-deep']],
    ['Recursion, DP and Greedy', ['recursion-dp', 'backtracking', 'greedy-intervals']],
  ],
  q: {
    'How would you choose a data structure for a problem': 'Big-O and Problem Solving',
  },
  sc: {
    'A function that finds which of 1 million orders': 'performance',
    'The search box suggests product names as the user': 'performance',
    'Your monorepo build script builds packages': 'incident',
    'Your API must reject a user who sends more than': 'performance',
    'A dashboard must always show the 10 most active': 'performance',
    'A meeting-room booking page lets two people': 'incident',
  },
};

C['ai-llm'] = {
  cats: [
    ['LLM Fundamentals', ['what', 'tokens-context']],
    ['APIs, Prompting and Structured Output', ['api', 'prompting', 'streaming-structured']],
    ['Tools and Agents', ['tools', 'agents']],
    ['RAG and Embeddings', ['rag', 'embeddings-try', 'rag-deep']],
    ['Safety, Security and Cost', ['safety', 'prompt-injection']],
    ['Evaluation and Quality', ['evals']],
  ],
  q: {},
  sc: {
    'Your support chatbot told a customer a product': 'incident',
    'The monthly LLM bill went from': 'performance',
    'Your AI assistant can read a user': 'security',
    "Users say the document Q&A feature 'gets dumber'": 'incident',
    'You switched to a newer model version': 'migration',
  },
};

C.html = {
  cats: [
    ['Document Structure and Elements', ['intro', 'elements', 'document', 'text', 'attributes', 'entities', 'content-model', 'i18n-html']],
    ['Links, Lists, Tables and Media', ['lists-tables', 'links', 'media', 'tables-advanced', 'svg-canvas']],
    ['Forms and Validation', ['forms', 'controls', 'validation', 'forms-advanced']],
    ['Semantics and Accessibility', ['semantic', 'aria']],
    ['Interactive Elements and Web Components', ['native-widgets', 'web-components', 'popover-inert', 'dnd']],
    ['SEO, Meta Tags and Loading', ['seo', 'structured-data', 'resource-hints']],
  ],
  q: {},
  sc: {
    'Before a big client launch, an accessibility audit': 'incident',
    'Customers complain that password managers': 'incident',
    'Marketing reports that links to your product pages': 'incident',
    'After a server migration, names like': 'incident',
    'Your team built a custom dropdown with divs': 'design',
  },
};

C.css = {
  cats: [
    ['Selectors, Specificity and the Cascade', ['intro', 'adding', 'selectors', 'pseudo', 'cascade', 'selectors-advanced', 'scope-nesting']],
    ['Box Model, Display and Positioning', ['box', 'display', 'position', 'overflow']],
    ['Flexbox and Grid', ['flexbox', 'grid', 'flex-deep', 'grid-deep']],
    ['Responsive Design and Accessibility', ['responsive', 'modern', 'media-features', 'a11y-css']],
    ['Units, Colours and Typography', ['units-colors', 'typography', 'backgrounds', 'fonts']],
    ['Variables, Theming and Architecture', ['variables', 'custom-props-advanced', 'methodology', 'angular-css']],
    ['Animation and Performance', ['motion', 'scroll-features', 'view-transitions', 'css-performance']],
  ],
  q: {},
  sc: {
    'On some phones the page scrolls sideways': 'incident',
    'In a flex row with a long product title': 'incident',
    'A new dropdown menu in the header appears behind': 'incident',
    'Lighthouse shows a poor CLS': 'performance',
    'A side menu slide-in animation stutters': 'performance',
    'Your manager asks you to add dark mode': 'design',
    'You add a third-party widget and its CSS breaks': 'incident',
    'A keyboard user complains they cannot see': 'incident',
  },
};

C.js = {
  cats: [
    ['Variables, Types and Operators', ['intro', 'variables', 'operators', 'loops', 'strings', 'numbers-dates', 'coercion']],
    ['Functions, Scope and this', ['functions', 'scope', 'this']],
    ['Objects, Prototypes and Classes', ['arrays-objects', 'destructuring', 'collections', 'classes', 'prototypes']],
    ['Async and the Event Loop', ['async', 'json-fetch', 'promises-deep', 'event-loop', 'async-iteration']],
    ['DOM, Events and Browser APIs', ['dom', 'events-deep', 'browser-apis', 'patterns-fp', 'workers-storage']],
    ['Modules', ['modules', 'modules-edge']],
    ['Advanced Language Features', ['generators', 'regex', 'symbols-iterables', 'proxy-reflect', 'tagged', 'binary-data', 'weak']],
  ],
  q: {},
  sc: {
    'On a search page, users type quickly': 'incident',
    'Your dashboard SPA is left open all day': 'performance',
    'A customer in New York says the': 'incident',
    'Your error tracker shows thousands of': 'incident',
    'A form validates emails with a regular expression': 'performance',
    'The main JavaScript bundle is 2.5 MB': 'performance',
    'Orders in your admin UI sometimes open the wrong': 'incident',
  },
};

C.web = {
  cats: [
    ['How the Web Works', ['how', 'urls', 'devtools']],
    ['HTTP Methods and Status Codes', ['methods', 'idempotency', 'content-negotiation']],
    ['Headers, Cookies and Security', ['headers', 'http-security']],
    ['REST and API Design', ['rest', 'live', 'api-errors', 'fetch']],
    ['HTTP Caching', ['caching-http']],
  ],
  q: {},
  sc: {
    'A new feature works on localhost, but in production': 'incident',
    'Right after each deploy, some users get a blank': 'incident',
    "Users say the product page 'takes forever'": 'performance',
    'Your frontend crashes with': 'incident',
    'Some customers were charged twice': 'incident',
    'After moving the frontend to app.shop.com': 'incident',
  },
};

C.ts = {
  cats: [
    ['TypeScript Basics', ['why', 'types', 'inference', 'functions']],
    ['Unions, Narrowing and Guards', ['unions', 'literals-enums', 'guards', 'branded', 'this-assert']],
    ['Generics and Advanced Types', ['generics', 'utility', 'advanced-types', 'generics-deep', 'tuples']],
    ['Classes and Decorators', ['classes', 'oop', 'decorators']],
    ['Configuration and Declarations', ['tsconfig', 'declarations', 'merging', 'strict-flags']],
  ],
  q: {
    'TypeScript compiles, but you get a runtime crash': 'Unions, Narrowing and Guards',
  },
  sc: {
    'You are asked to migrate a 150,000-line': 'migration',
    'Your team turned on noUncheckedIndexedAccess': 'migration',
    'In code review you see as any and as User casts': 'team',
    'A third-party chart library has wrong types': 'design',
    'Type-checking in CI takes 9 minutes': 'performance',
    "After switching your NestJS (or Angular) project": 'migration',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
