/* iqcat-frontend.js: interview question categories for angular, rxjs, react, nextjs, fe-tooling, browser, pwa,
   realtime, ngrx, design-systems, microfrontends, vue-svelte, mobile. */
(function (C) {
C.angular = {
  cats: [
    ['Components and Templates', ['intro', 'components', 'control-flow', 'structure', 'binding', 'communication',
      'lifecycle', 'pipes', 'directives', 'templates-advanced', 'templates-edge', 'content-queries', 'dynamic',
      'encapsulation', 'structural', 'host-directives']],
    ['Signals and Change Detection', ['signals', 'signals-deep', 'signals-edge', 'change-detection', 'cd-manual', 'state']],
    ['Dependency Injection', ['services', 'di-deep', 'injection-context', 'providers-advanced', 'app-init']],
    ['Routing and HTTP', ['routing', 'routing-deep', 'router-advanced', 'http', 'http-deep', 'http-advanced']],
    ['Forms', ['forms', 'forms-deep', 'cva', 'forms-edge']],
    ['Performance and SSR', ['defer', 'performance', 'ssr', 'cdk', 'animations']],
    ['Security, i18n and Accessibility', ['security', 'security-deep', 'i18n-a11y', 'i18n-builtin']],
    ['Testing and Debugging', ['testing', 'debugging']],
    ['Build, Libraries and Upgrades', ['libraries', 'elements', 'build-config', 'schematics']],
  ],
  q: {},
  sc: {
    'An Angular orders page shows 5,000 rows': 'performance',
    'Memory in a long-running Angular dashboard': 'incident',
    'Your company has a large app on Angular 15': 'migration',
    'After enabling OnPush on a component': 'incident',
    'A security scanner flags your Angular app': 'security',
    'The checkout form has a custom address picker': 'incident',
    'Your team has three Angular apps that copy': 'design',
  },
};

C.rxjs = {
  cats: [
    ['Observables and Subscriptions', ['observables', 'cleanup', 'creation', 'custom-observable']],
    ['Operators', ['operators', 'flattening', 'combining', 'filtering-timing', 'aggregation', 'custom-operators']],
    ['Subjects, Sharing and Errors', ['subjects', 'hot-cold', 'errors-sharing']],
    ['Testing, Schedulers and Pitfalls', ['schedulers', 'marble-testing', 'pitfalls']],
  ],
  q: {},
  sc: {
    'Users of a search page report that results': 'incident',
    'A dashboard makes the same /api/user request': 'performance',
    'A live price ticker stops updating forever': 'incident',
    'Clicking "Pay" twice quickly charges': 'incident',
    'You inherit an Angular codebase with deeply nested': 'migration',
  },
};

C.react = {
  cats: [
    ['Components, JSX and State', ['intro', 'jsx', 'props', 'state', 'lists-conditions', 'vs-angular']],
    ['Hooks and Effects', ['effects', 'forms-refs', 'hooks', 'reducer', 'refs-portals', 'effects-edge']],
    ['Context and State Management', ['context', 'data', 'state-libs']],
    ['Rendering and Performance', ['performance', 'concurrent', 'tools']],
    ['Suspense and React 19', ['suspense-errors', 'react19']],
    ['Patterns, Styling and Testing', ['patterns', 'styling', 'testing']],
  ],
  q: {},
  sc: {
    'After a refactor, a React page freezes': 'incident',
    'A React table with 5,000 rows takes 3 seconds': 'performance',
    'Users of a single-page React app report the tab': 'performance',
    "Your company's React app uses a single giant Context": 'performance',
    'A design-system Modal in your React app traps': 'incident',
    'After a deploy, some users see a white screen': 'incident',
    'A form in your React app lets users type, but': 'incident',
  },
};

C.nextjs = {
  cats: [
    ['Fundamentals and Routing', ['intro', 'structure', 'routing', 'routing-advanced', 'when']],
    ['Server and Client Components', ['server-client', 'server-actions', 'route-handlers']],
    ['Rendering, Data and Caching', ['data', 'rendering', 'caching-deep', 'request-apis', 'errors-notfound']],
    ['Middleware, Auth and Runtimes', ['middleware', 'runtimes', 'i18n-auth']],
    ['Configuration and Deployment', ['metadata', 'styling-env', 'config', 'deploy', 'testing-observability']],
  ],
  q: {},
  sc: {
    'After a release, LCP on the product page went': 'performance',
    'After adding dark mode, your Next.js app shows': 'incident',
    'Product managers complain that after editing': 'incident',
    'A security review finds that a Server Action': 'security',
    'Your self-hosted Next.js Docker image is 1.8 GB': 'performance',
    'A Next.js page that should be fast now takes': 'performance',
  },
};

C['fe-tooling'] = {
  cats: [
    ['Builds and Bundling', ['build', 'dev-server', 'modules-bundling', 'bundle-analysis', 'env-targets']],
    ['Web Performance', ['performance', 'web-vitals']],
    ['Configuration and Storage', ['runtime-config', 'storage']],
    ['Testing, Linting and Monorepos', ['fe-tests', 'linting', 'monorepo-tools']],
  ],
  q: {},
  sc: {
    'After a dependency update, your main JavaScript': 'performance',
    'The day after a release, error tracking shows': 'incident',
    'Your monorepo has 40 packages and CI takes': 'performance',
    'QA approved build 1.4.0 against the QA API': 'design',
    'Your team argues in every code review about': 'team',
    'Your INP field score is 450 ms on the product': 'performance',
  },
};

C.browser = {
  cats: [
    ['Rendering Pipeline', ['pipeline', 'reflow', 'compositing']],
    ['Event Loop and Main Thread', ['event-loop', 'workers']],
    ['Loading, Caching and Storage', ['loading', 'cache-storage', 'resource-hints']],
    ['DevTools and Memory', ['devtools', 'memory-leaks']],
    ['Security', ['security-model']],
  ],
  q: {
    'Compare cookies, localStorage, sessionStorage': 'Loading, Caching and Storage',
  },
  sc: {
    'After a release, some users still get the old': 'incident',
    'A marketing page has a CLS of 0.35': 'performance',
    'Your web app works at a desk but becomes sluggish': 'performance',
    "A page's LCP is 4 s on mobile": 'performance',
    'A third-party chat widget added by marketing': 'performance',
  },
};

C.pwa = {
  cats: [
    ['PWA Basics and Installability', ['what', 'manifest', 'install-ux']],
    ['Service Workers and Caching', ['sw', 'strategies', 'sw-lifecycle']],
    ['Offline Data and Push', ['push', 'offline-data']],
  ],
  q: {},
  sc: {
    'A buggy service worker went to production': 'incident',
    'Field workers use your PWA to fill in inspection': 'incident',
    'Your manager asks why your PWA does not show': 'incident',
    'After you added a service worker with a "cache': 'security',
    'Push notifications from your PWA reach Android': 'design',
  },
};

C.realtime = {
  cats: [
    ['Choosing and Using WebSockets', ['choose', 'websocket', 'protocols']],
    ['Reconnects and Missed Messages', ['reconnect', 'backoff']],
    ['Scaling and Delivery', ['scaling', 'presence', 'backpressure']],
  ],
  q: {},
  sc: {
    'Every time you deploy the WebSocket servers': 'incident',
    'Users of your chat app say messages sometimes': 'incident',
    'You add a second WebSocket server behind': 'incident',
    'Your product team wants live order status': 'design',
    'During a big live sports event, your real-time': 'performance',
  },
};

C.ngrx = {
  cats: [
    ['Store Basics', ['when', 'classic', 'reducer-purity', 'devtools']],
    ['Effects, Selectors and Testing', ['effects', 'selectors-deep', 'testing-ngrx']],
    ['SignalStore', ['signal-store', 'signal-store-deep']],
  ],
  q: {},
  sc: {
    'Users report that after they edit a customer': 'incident',
    'After a refactor, saving a form sends the same': 'incident',
    'Your team wants to move a large app from classic': 'migration',
    'An NgRx app gets slower as users work': 'performance',
    'A junior developer added NgRx actions': 'team',
  },
};

C['design-systems'] = {
  cats: [
    ['Foundations and Tokens', ['what', 'tokens', 'token-tiers']],
    ['Components and Storybook', ['components', 'storybook', 'api-design']],
    ['Testing and Accessibility', ['visual-tests', 'docs-a11y']],
    ['Versioning and Adoption', ['versioning']],
  ],
  q: {},
  sc: {
    'Your design system team released a minor version': 'incident',
    'Three product teams built their own date pickers': 'team',
    'A brand refresh needs new colours across 15 apps': 'migration',
    "An accessibility audit of your company's apps": 'design',
    "Your component library's Card has grown to 28": 'design',
  },
};

C.microfrontends = {
  cats: [
    ['Concepts and Composition', ['what', 'how', 'module-federation']],
    ['Isolation and Communication', ['rules', 'communication']],
    ['Trade-offs and Testing', ['tradeoffs']],
  ],
  q: {},
  sc: {
    'In your Module Federation setup, the checkout': 'incident',
    'The search team deployed their micro-frontend': 'incident',
    'After the team split the app into six micro': 'incident',
    'A startup with one team of 6 developers': 'design',
    'In your micro-frontend app, after logging out': 'security',
  },
};

C['vue-svelte'] = {
  cats: [
    ['Vue', ['vue', 'vue-deep']],
    ['Svelte', ['svelte', 'svelte-deep']],
    ['Comparing Frameworks', ['compare']],
  ],
  q: {
    'What are common reactivity gotchas in Vue and': 'Comparing Frameworks',
  },
  sc: {
    'In a Vue 3 app, a developer destructures': 'incident',
    'You are upgrading a Svelte 4 app to Svelte 5': 'migration',
    'Your company has Angular, React and Vue apps': 'design',
    'A Nuxt page shows the right data in the server': 'incident',
    'In a Svelte 5 component, a developer pushes': 'incident',
  },
};

C.mobile = {
  cats: [
    ['Choosing an Approach', ['options', 'native-basics']],
    ['Cross-Platform Frameworks', ['capacitor', 'react-native']],
    ['Backends, Offline and Security', ['mobile-backend', 'mobile-concerns']],
    ['Releasing Apps', ['release-mobile']],
  ],
  q: {},
  sc: {
    'Apple rejected your app update under guideline': 'incident',
    'You changed an API field from price (number)': 'incident',
    "Your React Native app's crash-free rate dropped": 'incident',
    'A security review of your mobile app finds': 'security',
    'Marketing wants to change the home screen layout': 'design',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
