(function (D) {
  var H = window.SCHOOL_HELP, OV = H.OV, RC = H.RC;
  var E = window.SCHOOL_EXTRAS, S = window.SCHOOL_SCENARIOS;

/* ======================= ANGULAR (deep) ======================= */
D.angular = [
{ after: 'intro', id: 'structure', t: 'Project Structure and Bootstrapping',
  b: `<ul><li><code>main.ts</code>: starts the app with <code>bootstrapApplication(App, appConfig)</code>.</li><li><code>app.config.ts</code>: app-wide providers: router, HttpClient, interceptors, animations, error handler.</li><li><code>app.routes.ts</code>: the URL map.</li><li><b>Standalone components</b> import what they use directly; NgModules are the older style.</li><li><code>angular.json</code>: build, serve and test settings per project; <b>workspaces</b> can hold many apps and libraries.</li><li>Feature folders keep a page, its components, services and routes together.</li></ul>`,
  ex: { l: 'ts', c: `
// main.ts
bootstrapApplication(App, appConfig).catch(err => console.error(err));

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};` } },
{ after: 'components', id: 'binding', t: 'Template Binding in Depth',
  b: `<div class="tw"><table><tr><th>Syntax</th><th>Direction</th><th>Example</th></tr>
<tr><td><code>{{ expr }}</code></td><td>data → text</td><td><code>{{ task().title }}</code></td></tr>
<tr><td><code>[prop]</code></td><td>data → property</td><td><code>[disabled]="saving()"</code></td></tr>
<tr><td><code>[attr.x]</code></td><td>data → attribute</td><td><code>[attr.aria-label]="label"</code></td></tr>
<tr><td><code>[class.x]</code> / <code>[style.x]</code></td><td>data → class/style</td><td><code>[class.done]="t.done"</code></td></tr>
<tr><td><code>(event)</code></td><td>view → code</td><td><code>(click)="save()"</code></td></tr>
<tr><td><code>[(x)]</code></td><td>two-way</td><td><code>[(ngModel)]="name"</code>, <code>[(value)]</code> with <code>model()</code></td></tr>
<tr><td><code>#ref</code></td><td>template reference</td><td><code>&lt;input #q&gt; (click)="search(q.value)"</code></td></tr>
<tr><td><code>@let</code></td><td>local template variable</td><td><code>@let user = user$ | async;</code></td></tr></table></div>
<p>Keep template expressions simple; never call expensive functions or create new objects in bindings.</p>` },
{ id: 'communication', t: 'Component Communication',
  b: `<ul><li><b>Parent → child</b>: <code>input()</code> / <code>input.required()</code>.</li><li><b>Child → parent</b>: <code>output()</code> and <code>.emit()</code>.</li><li><b>Two-way</b>: <code>model()</code> for <code>[(value)]</code>.</li><li><b>Parent reads child</b>: <code>viewChild(ChildComponent)</code>.</li><li><b>Content projection</b>: <code>&lt;ng-content&gt;</code> and <code>&lt;ng-content select="[header]"&gt;</code> slot outside HTML into a component.</li><li><b>Unrelated components</b>: a shared service with signals.</li></ul>`,
  ex: { l: 'ts', c: `
@Component({
  selector: 'app-card',
  template: \`
    <header><ng-content select="[card-title]" /></header>
    <section><ng-content /></section>
    <button (click)="closed.emit()">Close</button>
  \`,
})
export class Card {
  closed = output<void>();
  expanded = model(false);          // parent can use [(expanded)]
}

// parent template:
// <app-card [(expanded)]="open" (closed)="onClose()">
//   <h3 card-title>Claim 1042</h3>
//   <p>Details…</p>
// </app-card>` } },
{ id: 'lifecycle', t: 'Lifecycle Hooks',
  b: `<div class="tw"><table><tr><th>Hook</th><th>Runs</th><th>Use for</th></tr>
<tr><td><code>constructor</code></td><td>Class created</td><td><code>inject()</code> only; inputs not set yet</td></tr>
<tr><td><code>ngOnInit</code></td><td>After first inputs</td><td>Load data that needs inputs</td></tr>
<tr><td><code>ngOnChanges</code></td><td>When decorator inputs change</td><td>Older style; prefer <code>computed</code></td></tr>
<tr><td><code>afterNextRender</code> / <code>afterEveryRender</code></td><td>After DOM is painted</td><td>Measuring, focusing, third-party DOM libraries</td></tr>
<tr><td><code>ngOnDestroy</code> / <code>DestroyRef.onDestroy</code></td><td>Before removal</td><td>Clean up timers, listeners, subscriptions</td></tr></table></div>
<p>With signals, most hook logic becomes <code>computed()</code> and <code>effect()</code>.</p>` },
{ after: 'signals', id: 'signals-deep', t: 'Signals in Depth',
  b: `<ul><li><code>signal()</code>, <code>computed()</code>, <code>effect()</code> (from the previous lesson).</li><li><code>linkedSignal()</code>: writable state that resets when a source changes (e.g. selected item resets when the list changes).</li><li><code>resource()</code> / <code>httpResource()</code>: load async data as signals with <code>value()</code>, <code>isLoading()</code>, <code>error()</code>.</li><li><code>untracked()</code>: read a signal without depending on it.</li><li>Signal inputs (<code>input()</code>) and queries (<code>viewChild()</code>) are signals too.</li><li>Effects are for side effects (logging, syncing to storage), not for copying one signal into another; use <code>computed</code> for that.</li></ul>`,
  ex: { l: 'ts', c: `
export class ListPage {
  projectId = input.required<string>();
  lists = httpResource<CustomList[]>(() => '/api/custom-list?projectId=' + this.projectId());
  selected = linkedSignal(() => this.lists.value()?.[0] ?? null);
  count = computed(() => this.lists.value()?.length ?? 0);

  constructor() {
    effect(() => localStorage.setItem('lastProject', this.projectId()));
  }
}` } },
{ id: 'change-detection', t: 'Change Detection: Zones, Zoneless and OnPush',
  b: `<p><b>Change detection</b> is how Angular decides which parts of the screen to re-render.</p>
<ul><li><b>Zone.js</b> (classic): Angular checks the whole tree after any async event. Simple but does extra work.</li><li><b>OnPush</b>: a component re-checks only when its inputs change, an event happens inside it, or a signal it reads changes.</li><li><b>Zoneless</b> (modern): no Zone.js; signals and events tell Angular exactly what changed. Faster and more predictable.</li></ul>
<p>In zoneless apps, changing a plain field inside a <code>setTimeout</code> won't update the view; use a signal.</p>` },
{ after: 'control-flow', id: 'pipes', t: 'Pipes',
  b: `<p>A <b>pipe</b> formats a value in the template: <code>{{ value | pipeName:arg }}</code>.</p>
<ul><li>Built-in: <code>date</code>, <code>currency</code>, <code>number</code>, <code>percent</code>, <code>uppercase</code>, <code>json</code>, <code>keyvalue</code>, <code>async</code>.</li><li><b>Pure</b> pipes (default) run only when the input changes: cheap.</li><li>Write your own for repeated formatting.</li></ul>`,
  ex: { l: 'ts', c: `
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    return (name ?? '').split(' ').map(p => p[0]).join('').toUpperCase();
  }
}

// template:
// {{ task.dueAt | date:'mediumDate' }} · {{ amount | currency:'INR' }} · {{ owner.name | initials }}` } },
{ id: 'directives', t: 'Directives',
  b: `<ul><li><b>Components</b> are directives with a template.</li><li><b>Attribute directives</b> change the behaviour or look of an existing element (<code>appAutofocus</code>, <code>hasPermission</code>).</li><li><b>Structural directives</b> add or remove elements; the old <code>*ngIf</code>/<code>*ngFor</code> are replaced by <code>@if</code>/<code>@for</code>.</li><li><code>host</code> bindings attach listeners or attributes to the element the directive sits on.</li></ul>`,
  ex: { l: 'ts', c: `
@Directive({
  selector: '[appAutofocus]',
  host: { '[attr.data-autofocus]': 'true' },
})
export class AutofocusDirective {
  private el = inject(ElementRef<HTMLElement>);
  constructor() { afterNextRender(() => this.el.nativeElement.focus()); }
}

// <input appAutofocus>` } },
{ id: 'defer', t: '@defer and Lazy Loading',
  b: `<p><code>@defer</code> loads a part of a template (and its code) later, so the first screen is fast.</p>
<ul><li>Triggers: <code>on viewport</code>, <code>on idle</code>, <code>on interaction</code>, <code>on hover</code>, <code>on timer(2s)</code>, <code>when cond</code>.</li><li>Blocks: <code>@placeholder</code>, <code>@loading</code>, <code>@error</code>.</li><li>Use it for heavy editors, charts and anything below the fold.</li></ul>`,
  ex: { l: 'html', c: `
@defer (on viewport) {
  <app-process-diagram [processId]="id()" />
} @placeholder {
  <div class="skeleton" style="height:320px"></div>
} @loading (minimum 300ms) {
  <p>Loading diagram…</p>
} @error {
  <p>Couldn't load the diagram.</p>
}` } },
{ after: 'services', id: 'di-deep', t: 'Dependency Injection in Depth',
  b: `<ul><li><code>providedIn: 'root'</code>: one shared instance for the whole app.</li><li><code>providers: [X]</code> on a component or route: a separate instance for that part of the tree.</li><li><b>Injection tokens</b> for values that aren't classes: <code>new InjectionToken&lt;string&gt;('API_URL')</code>.</li><li><code>useValue</code>, <code>useClass</code>, <code>useFactory</code>, <code>useExisting</code> choose what to provide.</li><li><b>Hierarchical injectors</b>: Angular looks up the tree until it finds a provider.</li><li><code>inject(X, { optional: true })</code> when it may not exist.</li></ul>`,
  ex: { l: 'ts', c: `
export const API_URL = new InjectionToken<string>('API_URL');

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: API_URL, useFactory: () => window.env.API_URL },
    { provide: ErrorHandler, useClass: AppErrorHandler },
  ],
};

@Injectable({ providedIn: 'root' })
export class ListApi {
  private base = inject(API_URL);
}` } },
{ id: 'state', t: 'State Management',
  b: `<p><b>State</b> is the data the UI shows. Where to keep it:</p>
<ul><li><b>Inside a component</b>: signals for local UI state (open/closed, form values).</li><li><b>In a service with signals</b>: shared state for a feature (current project, selected list). Expose read-only signals and methods that change them.</li><li><b>A store library</b> (NgRx SignalStore or classic NgRx): for big apps with complex flows and dev tools.</li><li><b>The URL</b>: filters and selected ids, so pages can be bookmarked and shared.</li><li><b>The server</b> is the real source of truth; client state is a cache of it.</li></ul>`,
  ex: { l: 'ts', c: `
@Injectable({ providedIn: 'root' })
export class ProjectStore {
  private readonly _current = signal<Project | null>(null);
  readonly current = this._current.asReadonly();
  readonly isAdmin = computed(() => this._current()?.role === 'admin');

  select(p: Project) { this._current.set(p); }
}` } },
{ after: 'routing', id: 'routing-deep', t: 'Routing in Depth',
  b: `<ul><li><b>Route params</b>: <code>path: 'lists/:id'</code>; with <code>withComponentInputBinding()</code> the id arrives as an <code>input()</code>.</li><li><b>Query params</b>: <code>?page=2</code> for filters.</li><li><b>Child routes</b> and <code>&lt;router-outlet&gt;</code> for nested layouts.</li><li><b>Guards</b>: <code>canActivate</code> (enter?), <code>canMatch</code> (even load the code?), <code>canDeactivate</code> (leave with unsaved changes?).</li><li><b>Resolvers</b>: load data before showing a page.</li><li><b>Navigation</b>: <code>routerLink</code> in templates, <code>router.navigate()</code> in code.</li><li>A wildcard <code>**</code> route shows "not found".</li></ul>`,
  ex: { l: 'ts', c: `
export const routes: Routes = [
  {
    path: 'projects/:projectId',
    loadComponent: () => import('./project/project-shell'),
    canMatch: [permissionGuard('projects:read')],
    children: [
      { path: 'lists', loadComponent: () => import('./lists/lists.page') },
      { path: 'lists/:id', loadComponent: () => import('./lists/list-detail.page'),
        canDeactivate: [unsavedChangesGuard] },
    ],
  },
  { path: '**', loadComponent: () => import('./not-found.page') },
];

// list-detail.page.ts
id = input.required<string>();   // from :id` } },
{ after: 'http', id: 'http-deep', t: 'HTTP: Errors, Retry and Testing',
  b: `<ul><li>Handle errors close to where the user sees them: show a message, keep the form usable.</li><li><code>retry({ count: 2, delay: 500 })</code> for safe reads (GET), never blindly for writes.</li><li><code>HttpParams</code> for query strings; <code>HttpContext</code> to pass flags to interceptors (e.g. "skip error toast").</li><li>Test with <code>provideHttpClientTesting()</code> and <code>HttpTestingController</code>: expect a request, flush a fake response.</li></ul>`,
  ex: { l: 'ts', c: `
it('loads lists', () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const api = TestBed.inject(ListApi);
  const http = TestBed.inject(HttpTestingController);

  let result: CustomList[] = [];
  api.load('p-1').subscribe(r => (result = r));
  http.expectOne('/api/custom-list?projectId=p-1').flush([{ id: '1', name: 'VIP' }]);

  expect(result.length).toBe(1);
  http.verify();
});` } },
{ after: 'forms', id: 'forms-deep', t: 'Forms in Depth',
  b: `<ul><li><b>Typed forms</b>: <code>FormGroup</code> knows each control's type.</li><li><b>FormArray</b>: a dynamic list of controls (rows the user can add).</li><li><b>Custom validators</b>: a function returning <code>null</code> or an error object.</li><li><b>Async validators</b>: check the server ("name already taken").</li><li><b>Cross-field</b> validators on the group (end date after start date).</li><li><b>ControlValueAccessor</b>: make your own component work with <code>formControl</code>/<code>ngModel</code>.</li><li><b>Template-driven forms</b> (<code>ngModel</code>) are fine for tiny forms.</li><li><b>Signal Forms</b> are the newest model for forms built on signals.</li></ul>`,
  ex: { l: 'ts', c: `
const noSpaces: ValidatorFn = c => /\\s/.test(c.value ?? '') ? { noSpaces: true } : null;

form = new FormGroup({
  code: new FormControl('', { nonNullable: true, validators: [Validators.required, noSpaces] }),
  items: new FormArray([new FormControl('', { nonNullable: true })]),
});

addItem() { this.form.controls.items.push(new FormControl('', { nonNullable: true })); }` } },
{ id: 'testing', t: 'Testing Angular',
  b: `<ul><li><b>TestBed</b> creates a component with its dependencies; replace services with fakes.</li><li>Query the DOM through the fixture and assert what the user would see.</li><li><b>Component harnesses</b> (Angular CDK) give stable APIs for interacting with library components.</li><li>Test behaviour (what happens on click, on error), not private implementation.</li></ul>`,
  ex: { l: 'ts', c: `
it('shows "No lists yet" when empty', async () => {
  await TestBed.configureTestingModule({
    imports: [ListsPage],
    providers: [{ provide: CustomListApi, useValue: { load: () => of([]) } }],
  }).compileComponents();

  const fixture = TestBed.createComponent(ListsPage);
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('No lists yet');
});` } },
{ id: 'security', t: 'Angular Security',
  b: `<ul><li>Angular escapes all <code>{{ }}</code> text and sanitises <code>[innerHTML]</code>, so injected scripts don't run.</li><li><code>DomSanitizer.bypassSecurityTrust…</code> turns that protection off. Only use it on content you fully control.</li><li>Never build URLs or HTML by concatenating user input.</li><li>Keep tokens out of JavaScript-readable storage; let HttpOnly cookies carry sessions.</li><li>Route guards are UX only; the backend enforces permissions.</li></ul>` },
{ id: 'performance', t: 'Angular Performance',
  b: `<ul><li>Lazy-load routes and <code>@defer</code> heavy parts.</li><li>Stable <code>track</code> in <code>@for</code>.</li><li>Zoneless / OnPush and signals to limit re-rendering.</li><li>Pure pipes or <code>computed</code> instead of functions in templates.</li><li><code>NgOptimizedImage</code> (<code>ngSrc</code>) for images.</li><li>Virtual scrolling (CDK) for very long lists.</li><li>Bundle budgets in <code>angular.json</code>.</li></ul>` },
{ id: 'i18n-a11y', t: 'Internationalisation and Accessibility',
  b: `<ul><li><b>i18n</b>: keep user-facing text out of code, in translation files; format dates, numbers and currency with the locale.</li><li>Use translation keys, not concatenated sentences (word order differs between languages).</li><li><b>Accessibility</b>: semantic elements, labels, keyboard support, focus management in dialogs, <code>aria-live</code> for status messages. Angular CDK's <code>a11y</code> package helps (FocusTrap, LiveAnnouncer).</li></ul>` },
{ id: 'ssr', t: 'SSR, Hydration and Animations',
  b: `<ul><li><b>Server-side rendering</b> (<code>@angular/ssr</code>): the server sends ready HTML for faster first paint and SEO.</li><li><b>Hydration</b>: the browser reuses that HTML instead of re-creating it. Incremental hydration hydrates parts on demand.</li><li>Code must not touch <code>window</code> or <code>document</code> directly during server rendering; use <code>afterNextRender</code>.</li><li><b>Animations</b>: CSS transitions first; Angular's animation APIs for enter/leave.</li></ul>
<p>Apps behind a login (like an internal business tool) usually don't need SSR.</p>` },
{ id: 'libraries', t: 'Libraries, Workspaces and Schematics',
  b: `<ul><li>A <b>library</b> is reusable Angular code published as a package (built with ng-packagr).</li><li>Libraries expose a <b>public API</b> (<code>public-api.ts</code>); keep it small and stable.</li><li><b>Peer dependencies</b> let the app choose the Angular version.</li><li><b>Schematics</b> (<code>ng generate</code>, <code>ng update</code>) generate and migrate code.</li></ul>` }
];

/* ======================= RXJS (deep) ======================= */
D.rxjs = [
{ after: 'observables', id: 'creation', t: 'Creating Observables',
  b: `<div class="tw"><table><tr><th>Function</th><th>Emits</th></tr><tr><td><code>of(1, 2, 3)</code></td><td>Given values, then completes</td></tr><tr><td><code>from(array | promise)</code></td><td>Each item / the promise result</td></tr><tr><td><code>fromEvent(el, 'click')</code></td><td>DOM events</td></tr><tr><td><code>interval(1000)</code> / <code>timer(500)</code></td><td>Ticks</td></tr><tr><td><code>EMPTY</code> / <code>throwError(() =&gt; err)</code></td><td>Nothing / an error</td></tr></table></div>` },
{ id: 'subjects', t: 'Subjects',
  b: `<ul><li><b>Subject</b>: you push values with <code>next()</code>; subscribers get values from then on.</li><li><b>BehaviorSubject</b>: has a current value; new subscribers get it immediately.</li><li><b>ReplaySubject(n)</b>: replays the last n values.</li></ul>
<p>In modern Angular, a <code>signal</code> usually replaces a BehaviorSubject for state. Expose <code>asObservable()</code>, never the Subject itself.</p>` },
{ after: 'operators', id: 'flattening', t: 'mergeMap vs concatMap vs switchMap vs exhaustMap',
  b: `<div class="tw"><table><tr><th>Operator</th><th>When a new value arrives while the previous inner work runs</th><th>Use for</th></tr>
<tr><td><code>switchMap</code></td><td>Cancel the previous</td><td>Search, latest selection</td></tr>
<tr><td><code>concatMap</code></td><td>Queue it, run in order</td><td>Saves that must stay in order</td></tr>
<tr><td><code>mergeMap</code></td><td>Run in parallel</td><td>Independent work (with a concurrency limit)</td></tr>
<tr><td><code>exhaustMap</code></td><td>Ignore it until the current finishes</td><td>Submit buttons, login</td></tr></table></div>` },
{ id: 'combining', t: 'Combining Streams',
  b: `<ul><li><code>combineLatest([a$, b$])</code>: whenever any emits, the latest of each.</li><li><code>forkJoin([a$, b$])</code>: wait for all to complete, then one result (parallel HTTP calls).</li><li><code>merge(a$, b$)</code>: values from both as they come.</li><li><code>withLatestFrom(b$)</code>: on each a, add b's latest.</li><li><code>startWith</code>, <code>distinctUntilChanged</code>, <code>scan</code> (running totals), <code>tap</code> (side effects).</li></ul>` },
{ id: 'errors-sharing', t: 'Errors, Retry and Sharing',
  b: `<ul><li>An error ends a stream. Put <code>catchError</code> <b>inside</b> the flattening operator so the outer stream survives.</li><li><code>retry({ count: 3, delay: 1000 })</code> for flaky reads.</li><li><b>Cold</b> observables (HTTP) run once per subscriber; <b>hot</b> ones (events) are shared.</li><li><code>shareReplay({ bufferSize: 1, refCount: true })</code> shares one HTTP call among many subscribers.</li><li><code>toSignal</code> / <code>toObservable</code> bridge RxJS and signals.</li></ul>`,
  ex: { l: 'ts', c: `
saves$.pipe(
  concatMap(list =>
    this.api.save(list).pipe(
      retry({ count: 2, delay: 500 }),
      catchError(() => { this.toast.error('Could not save'); return EMPTY; }),
    ),
  ),
).subscribe();` } }
];

/* ======================= REACT (new) ======================= */
var REACT_HEAD = '<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.development.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.development.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>\n<div id="root"></div>\n<script type="text/babel">\nconst { useState, useEffect } = React;\n';
var REACT_TAIL = '\nReactDOM.createRoot(document.getElementById("root")).render(<App />);\n</script>';

window.SCHOOL_ADD_TOPICS.push({ track: 'fe', after: 'rxjs', topic: { id: 'react', name: 'React', level: 'int', blurb: 'Components, JSX, props, state, hooks, effects, context, data fetching and testing.', lessons: [
{ id: 'intro', t: 'React Introduction',
  b: `<p><b>React</b> is a JavaScript library for building user interfaces from <b>components</b>. Unlike Angular, it focuses only on the view; routing, data fetching and forms come from other libraries or from a framework like <b>Next.js</b>.</p>
<ul><li>Components are plain functions that return <b>JSX</b>: HTML-like syntax inside JavaScript.</li><li>When state changes, React re-runs the component and updates only what changed in the page.</li><li>Data flows one way: parent → child through props.</li></ul>
<p>The examples load React from a CDN in the Try-it window (needs internet).</p>`,
  ex: { l: 'html', c: REACT_HEAD + 'function App() {\n  return <h1>Hello from React</h1>;\n}' + REACT_TAIL }, run: true },
{ id: 'jsx', t: 'JSX',
  b: `<ul><li>Use <code>className</code> instead of <code>class</code>, <code>htmlFor</code> instead of <code>for</code>.</li><li>Insert JavaScript with <code>{ }</code>: <code>{task.title}</code>.</li><li>Return one root element (or a fragment <code>&lt;&gt;…&lt;/&gt;</code>).</li><li>Every tag must close: <code>&lt;input /&gt;</code>.</li><li>Inline styles are objects: <code>style={{ color: 'red' }}</code>.</li></ul>`,
  ex: { l: 'tsx', c: `
function TaskRow({ task }: { task: { title: string; done: boolean } }) {
  return (
    <>
      <label htmlFor="t1" className={task.done ? 'done' : ''}>{task.title}</label>
      <input id="t1" type="checkbox" checked={task.done} readOnly />
    </>
  );
}` } },
{ id: 'props', t: 'Components and Props',
  b: `<p><b>Props</b> are a component's inputs, passed like attributes. A component must never change its props. <code>children</code> is a special prop for nested content (like Angular's <code>ng-content</code>).</p>`,
  ex: { l: 'html', c: REACT_HEAD + 'function Badge({ status, children }) {\n  const color = status === "done" ? "#dcefe8" : "#fbeedc";\n  return <span style={{ background: color, padding: "2px 8px", borderRadius: 9 }}>{children}</span>;\n}\nfunction App() {\n  return <p><Badge status="done">Review claim</Badge> <Badge status="open">Approve payment</Badge></p>;\n}' + REACT_TAIL }, run: true },
{ id: 'state', t: 'State with useState',
  b: `<p><code>useState</code> gives a component memory. Calling the setter re-renders the component.</p>
<ul><li>Never change state directly; always call the setter with a new value.</li><li>Use the function form when the new value depends on the old: <code>setCount(c =&gt; c + 1)</code>.</li><li>For objects and arrays, create new ones: <code>setTasks([...tasks, t])</code>.</li></ul>`,
  ex: { l: 'html', c: REACT_HEAD + 'function App() {\n  const [tasks, setTasks] = useState(["Review claim"]);\n  const [title, setTitle] = useState("");\n  function add(e) {\n    e.preventDefault();\n    if (!title.trim()) return;\n    setTasks(t => [...t, title.trim()]);\n    setTitle("");\n  }\n  return (\n    <form onSubmit={add}>\n      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="New task" />\n      <button>Add</button>\n      <ul>{tasks.map((t, i) => <li key={i}>{t}</li>)}</ul>\n    </form>\n  );\n}' + REACT_TAIL }, run: true },
{ id: 'lists-conditions', t: 'Events, Lists and Conditional Rendering',
  b: `<ul><li>Events: <code>onClick={() =&gt; remove(t.id)}</code>.</li><li>Lists: <code>items.map(i =&gt; &lt;Row key={i.id} … /&gt;)</code>. The <code>key</code> must be stable and unique (like Angular's <code>track</code>), not the index when items can move.</li><li>Conditions: <code>{loading ? &lt;Spinner /&gt; : &lt;List /&gt;}</code> or <code>{error &amp;&amp; &lt;Error /&gt;}</code>. Beware <code>{count &amp;&amp; …}</code> renders "0".</li></ul>` },
{ id: 'effects', t: 'Side Effects with useEffect',
  b: `<p><code>useEffect</code> runs code <b>after</b> render: subscriptions, timers, syncing with the outside world.</p>
<ul><li>The dependency array says when to re-run: <code>[]</code> once, <code>[id]</code> when id changes.</li><li>Return a clean-up function to stop timers or listeners.</li><li>Don't use effects to compute values from props or state; just compute them during render.</li></ul>`,
  ex: { l: 'html', c: REACT_HEAD + 'function Clock() {\n  const [now, setNow] = useState(new Date());\n  useEffect(() => {\n    const id = setInterval(() => setNow(new Date()), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <p>{now.toLocaleTimeString()}</p>;\n}\nfunction App() {\n  const [show, setShow] = useState(true);\n  return <div><button onClick={() => setShow(s => !s)}>Toggle clock</button>{show && <Clock />}</div>;\n}' + REACT_TAIL }, run: true },
{ id: 'forms-refs', t: 'Forms and useRef',
  b: `<ul><li><b>Controlled inputs</b>: <code>value</code> from state + <code>onChange</code> updates it. React is the source of truth.</li><li><b>Uncontrolled</b>: read the value from the DOM when needed (simpler for big forms; libraries like React Hook Form).</li><li><code>useRef</code> holds a value that survives renders without causing one, or a reference to a DOM element (<code>ref.current.focus()</code>).</li></ul>` },
{ id: 'context', t: 'Context and Shared State',
  b: `<p><b>Context</b> passes data deep into the tree without threading props through every level (current user, theme, locale).</p>
<ul><li><code>createContext</code>, a <code>Provider</code> high in the tree, <code>useContext</code> below.</li><li>For complex shared state, use a store library (Zustand, Redux Toolkit) or a server-state library (TanStack Query).</li></ul>`,
  ex: { l: 'tsx', c: `
const UserContext = createContext<{ name: string } | null>(null);

export function App() {
  return (
    <UserContext.Provider value={{ name: 'Asha' }}>
      <Header />
    </UserContext.Provider>
  );
}

function Header() {
  const user = useContext(UserContext);
  return <p>Signed in as {user?.name}</p>;
}` } },
{ id: 'hooks', t: 'Custom Hooks and Rules of Hooks',
  b: `<p>A <b>custom hook</b> is a function starting with <code>use</code> that bundles hooks into reusable logic.</p>
<p><b>Rules of hooks:</b> call hooks only at the top level of components or other hooks, never inside if/loops, so React can match them up on every render.</p>`,
  ex: { l: 'tsx', c: `
function useTasks(projectId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/api/tasks?projectId=' + projectId, { signal: ctrl.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then(setTasks)
      .catch(e => { if (e.name !== 'AbortError') setError('Could not load tasks'); });
    return () => ctrl.abort();
  }, [projectId]);

  return { tasks, error };
}` } },
{ id: 'performance', t: 'Rendering and Performance',
  b: `<ul><li>A component re-renders when its state, its parent or a context it reads changes.</li><li><code>useMemo</code> caches an expensive calculation; <code>useCallback</code> keeps a function identity stable; <code>React.memo</code> skips re-rendering a child whose props didn't change. Use them when measurement shows a problem.</li><li>Split big components; lazy-load with <code>React.lazy</code> and <code>Suspense</code>.</li></ul>` },
{ id: 'data', t: 'Data Fetching and Routing',
  b: `<ul><li><b>TanStack Query</b> handles server data: caching, loading and error states, refetching and retries.</li><li><b>React Router</b> maps URLs to components in single-page apps.</li><li>Or use <b>Next.js</b>, which provides routing and data fetching built in (next topic).</li></ul>` },
{ id: 'testing', t: 'Testing React',
  b: `<p><b>React Testing Library</b> renders a component and lets you interact with it the way a user would: find by role or label, click, type, assert.</p>`,
  ex: { l: 'tsx', c: `
test('adds a task', async () => {
  render(<TaskForm />);
  await userEvent.type(screen.getByPlaceholderText('New task'), 'Review claim');
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  expect(screen.getByText('Review claim')).toBeInTheDocument();
});` } },
{ id: 'vs-angular', t: 'React vs Angular',
  b: `<div class="tw"><table><tr><th></th><th>Angular</th><th>React</th></tr>
<tr><td>Type</td><td>Full framework</td><td>UI library</td></tr>
<tr><td>Templates</td><td>HTML templates with @if/@for</td><td>JSX in TypeScript</td></tr>
<tr><td>State</td><td>Signals, services</td><td>useState, context, stores</td></tr>
<tr><td>DI</td><td>Built in</td><td>Context or plain imports</td></tr>
<tr><td>Routing, HTTP, forms</td><td>Built in</td><td>Separate libraries or Next.js</td></tr>
<tr><td>Strength</td><td>Consistency in big teams</td><td>Flexibility, huge ecosystem</td></tr></table></div>
<p>The concepts are the same: components, one-way data flow, derived state, side effects with clean-up, lazy loading.</p>` }
]}});

/* ======================= NEXT.JS (new) ======================= */
window.SCHOOL_ADD_TOPICS.push({ track: 'fe', after: 'react', topic: { id: 'nextjs', name: 'Next.js', level: 'int', blurb: 'The React framework: file routing, server components, data fetching, server actions, deploy.', lessons: [
{ id: 'intro', t: 'Next.js Introduction',
  b: `<p><b>Next.js</b> is a framework built on React. It adds what React leaves out: file-based routing, rendering on the server, data fetching, API endpoints, image and font optimisation, and a production build.</p>
<ul><li>Pages can be rendered on the <b>server</b> (fast first load, SEO) or the <b>client</b> (rich interactivity), per component.</li><li>It is full-stack: the same project can hold UI and backend endpoints.</li></ul>`,
  ex: { l: 'bash', c: `
npx create-next-app@latest my-app --ts --app --eslint
cd my-app
npm run dev          # http://localhost:3000` } },
{ id: 'structure', t: 'Project Structure: the app Directory',
  b: `<div class="tw"><table><tr><th>File</th><th>Purpose</th></tr>
<tr><td><code>app/layout.tsx</code></td><td>Shell shared by pages (html, body, nav)</td></tr>
<tr><td><code>app/page.tsx</code></td><td>The page at <code>/</code></td></tr>
<tr><td><code>app/tasks/page.tsx</code></td><td>The page at <code>/tasks</code></td></tr>
<tr><td><code>app/tasks/[id]/page.tsx</code></td><td>Dynamic page <code>/tasks/7</code></td></tr>
<tr><td><code>loading.tsx</code></td><td>Shown while the page loads</td></tr>
<tr><td><code>error.tsx</code></td><td>Shown if the page throws</td></tr>
<tr><td><code>not-found.tsx</code></td><td>404 for this segment</td></tr>
<tr><td><code>app/api/tasks/route.ts</code></td><td>An API endpoint</td></tr>
<tr><td><code>public/</code></td><td>Static files</td></tr>
<tr><td><code>middleware.ts</code></td><td>Runs before requests (auth redirects)</td></tr></table></div>
<p>Folders in brackets are params; <code>(group)</code> folders organise routes without changing the URL.</p>` },
{ id: 'routing', t: 'Pages, Layouts and Navigation',
  b: `<ul><li>Each folder is a URL segment; <code>page.tsx</code> makes it visible.</li><li>Layouts wrap their child pages and keep state between navigations.</li><li><code>&lt;Link href="/tasks"&gt;</code> for client-side navigation; <code>useRouter()</code> in client components; <code>redirect()</code> on the server.</li><li>Dynamic params arrive as a prop.</li></ul>`,
  ex: { l: 'tsx', c: `
// app/tasks/[id]/page.tsx
import Link from 'next/link';

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await getTask(id);
  return (
    <main>
      <Link href="/tasks">← All tasks</Link>
      <h1>{task.title}</h1>
    </main>
  );
}` } },
{ id: 'server-client', t: 'Server Components vs Client Components',
  b: `<ul><li>By default, components in <code>app/</code> are <b>Server Components</b>: they run on the server, can read databases and secrets, and send only HTML to the browser (no JavaScript for them).</li><li>Add <code>'use client'</code> at the top of a file to make a <b>Client Component</b>: needed for state, effects, event handlers and browser APIs.</li><li>Keep client components small leaves; let server components do data work.</li><li>Server components can render client components and pass them serialisable props.</li></ul>`,
  ex: { l: 'tsx', c: `
// app/tasks/page.tsx  (server component)
import { AddTask } from './add-task';
export default async function Tasks() {
  const tasks = await db.task.findMany();       // runs on the server
  return (<><AddTask /><ul>{tasks.map(t => <li key={t.id}>{t.title}</li>)}</ul></>);
}

// app/tasks/add-task.tsx  (client component)
'use client';
import { useState } from 'react';
export function AddTask() {
  const [title, setTitle] = useState('');
  return <input value={title} onChange={e => setTitle(e.target.value)} />;
}` } },
{ id: 'data', t: 'Data Fetching and Caching',
  b: `<ul><li>In server components, just <code>await</code> data: <code>fetch</code>, a database client or an SDK.</li><li>Control caching per request: <code>fetch(url, { cache: 'no-store' })</code> for always-fresh data, or <code>{ next: { revalidate: 60 } }</code> to refresh at most every 60 s.</li><li>Fetch in parallel with <code>Promise.all</code> to avoid waterfalls.</li><li>Use <code>&lt;Suspense&gt;</code> to stream slow parts while the rest shows.</li></ul>` },
{ id: 'rendering', t: 'Rendering Strategies: SSR, SSG, ISR, CSR',
  b: `<div class="tw"><table><tr><th>Strategy</th><th>When HTML is made</th><th>Good for</th></tr>
<tr><td><b>SSG</b> (static)</td><td>At build time</td><td>Docs, marketing pages</td></tr>
<tr><td><b>ISR</b> (incremental static)</td><td>At build, then refreshed every N seconds</td><td>Product pages, blogs</td></tr>
<tr><td><b>SSR</b> (dynamic)</td><td>On every request</td><td>Personalised or always-fresh pages</td></tr>
<tr><td><b>CSR</b> (client)</td><td>In the browser</td><td>Highly interactive dashboards behind login</td></tr>
<tr><td><b>Streaming</b></td><td>Progressively, in chunks</td><td>Pages with some slow parts</td></tr></table></div>
<p>Next.js picks static or dynamic automatically based on what your page uses (cookies, headers, no-store fetches make it dynamic).</p>` },
{ id: 'server-actions', t: 'Server Actions',
  b: `<p>A <b>Server Action</b> is a function marked <code>'use server'</code> that runs on the server but can be called from a form or a client component, like a built-in API endpoint.</p>
<ul><li>Validate input on the server (zod) and check the user's permissions inside the action.</li><li>Call <code>revalidatePath()</code> so pages show the new data.</li></ul>`,
  ex: { l: 'tsx', c: `
// app/tasks/actions.ts
'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const Schema = z.object({ title: z.string().min(1).max(200) });

export async function createTask(formData: FormData) {
  const user = await requireUser();                      // auth check on the server
  const { title } = Schema.parse({ title: formData.get('title') });
  await db.task.create({ data: { title, ownerId: user.id } });
  revalidatePath('/tasks');
}

// app/tasks/page.tsx
// <form action={createTask}><input name="title" /><button>Add</button></form>` } },
{ id: 'route-handlers', t: 'Route Handlers (API Endpoints)',
  b: `<p>A <code>route.ts</code> file exports functions named after HTTP methods. Use them for webhooks, mobile clients or anything that needs a real HTTP API.</p>`,
  ex: { l: 'ts', c: `
// app/api/tasks/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const tasks = await db.task.findMany();
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const body = await req.json();
  if (!body.title) return NextResponse.json({ code: 'TITLE_REQUIRED', message: 'Title is required' }, { status: 400 });
  const task = await db.task.create({ data: { title: body.title } });
  return NextResponse.json(task, { status: 201 });
}` } },
{ id: 'middleware', t: 'Middleware and Authentication',
  b: `<p><code>middleware.ts</code> runs before a request reaches a page: redirect users who aren't signed in, rewrite URLs, set headers.</p>
<ul><li>Libraries like Auth.js handle OIDC login and sessions.</li><li>Middleware is a first gate only. Check permissions again where data is read or changed (server components, actions, route handlers).</li></ul>`,
  ex: { l: 'ts', c: `
// middleware.ts
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  if (!req.cookies.get('session')) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/tasks/:path*'] };` } },
{ id: 'metadata', t: 'Metadata, Images and Fonts',
  b: `<ul><li>Export <code>metadata</code> (or <code>generateMetadata</code>) from a page for its title, description and social cards.</li><li><code>next/image</code>: automatic resizing, lazy loading and modern formats.</li><li><code>next/font</code>: self-hosted fonts with no layout shift.</li></ul>`,
  ex: { l: 'tsx', c: `
export const metadata = { title: 'Tasks · Task Tracker', description: 'Your team\\'s tasks' };

import Image from 'next/image';
<Image src="/chart.png" alt="Tasks per week" width={640} height={360} />` } },
{ id: 'styling-env', t: 'Styling and Environment Variables',
  b: `<ul><li>Styling: global CSS, <b>CSS Modules</b> (<code>page.module.css</code>, scoped class names) or Tailwind.</li><li>Env vars live in <code>.env.local</code>. Only variables starting with <code>NEXT_PUBLIC_</code> are sent to the browser; everything else stays on the server.</li><li>Never put secrets in a <code>NEXT_PUBLIC_</code> variable.</li></ul>` },
{ id: 'deploy', t: 'Building and Deploying',
  b: `<ul><li><code>next build</code> then <code>next start</code> runs a production server.</li><li><b>Vercel</b> (the company behind Next.js) deploys it with zero config.</li><li><b>Docker</b>: set <code>output: 'standalone'</code> in <code>next.config</code> for a small self-contained server, then run it on Kubernetes like any Node service.</li><li><b>Static export</b> (<code>output: 'export'</code>) for sites with no server features; serve with nginx.</li></ul>`,
  ex: { l: 'dockerfile', c: `
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]` } },
{ id: 'when', t: 'When to Choose Next.js',
  b: `<div class="tw"><table><tr><th>Choose</th><th>When</th></tr>
<tr><td>Next.js</td><td>Public pages that need SEO and fast first load; a React team wanting one full-stack project</td></tr>
<tr><td>Angular SPA</td><td>Large logged-in business apps, big teams that value one opinionated framework</td></tr>
<tr><td>Plain React + Vite</td><td>Small interactive tools with a separate backend</td></tr></table></div>
<p>A typical business app is an Angular single-page app with a separate NestJS backend; that fits a large logged-in product. A public marketing site for it would be a good Next.js project.</p>` }
]}});

/* ---------- overviews, recaps, scenarios for React and Next.js ---------- */
E.react = {
  overview: OV('React', { what: `<p>The most widely used library for building user interfaces from components.</p>`, why: `<p>It made "UI as a function of state" mainstream: describe what the screen should look like for the current data, and React works out the DOM changes.</p>`, life: `<p>A photographer taking a fresh photo every time something changes, and a smart printer that only re-prints the parts of the photo that are different.</p>`, how: ['A component function runs and returns JSX.', 'React builds a virtual description of the UI.', 'State changes trigger the component to run again.', 'React compares old and new descriptions.', 'It updates only the changed parts of the real DOM.'], terms: [['Component', 'A function that returns UI.'], ['JSX', 'HTML-like syntax in JavaScript.'], ['Props', 'Inputs from the parent.'], ['State', 'A component\'s own memory.'], ['Hook', 'A use… function that adds features (state, effects).'], ['Key', 'Stable identity for list items.']] }),
  recap: RC('React', { know: ['Components, JSX and props.', 'State with useState and immutable updates.', 'Lists with keys and conditional rendering.', 'Effects with dependencies and clean-up.', 'Context, custom hooks and the rules of hooks.', 'When memoisation helps.', 'Testing like a user.'], mistakes: ['Mutating state directly.', 'Index as key in lists that reorder.', 'Using effects to derive values.', 'Missing effect clean-up.'], next: `<p><a href="#nextjs-overview">Next.js Overview</a>.</p>` })
};
E.nextjs = {
  overview: OV('Next.js', { what: `<p>A full-stack React framework with routing, server rendering, data fetching and API endpoints built in.</p>`, why: `<p>Plain React leaves many choices open. Next.js gives one standard way to build fast, SEO-friendly React apps that can also hold backend logic.</p>`, life: `<p>A restaurant that pre-cooks popular dishes (static pages), cooks some to order (server rendering), and lets you add toppings at the table (client components).</p>`, how: ['A request arrives for a URL.', 'Middleware may redirect or rewrite it.', 'Next.js finds the matching folder in app/ and runs its layouts and page on the server.', 'Server components fetch data and render HTML.', 'The browser shows the HTML and hydrates client components to make them interactive.'], terms: [['App Router', 'Routing from folders in app/.'], ['Server Component', 'Runs only on the server.'], ['Client Component', 'Marked use client; runs in the browser.'], ['Server Action', 'A server function called from forms.'], ['SSR / SSG / ISR', 'Render per request / at build / at build then refresh.'], ['Route Handler', 'An API endpoint in route.ts.']] }),
  recap: RC('Next.js', { know: ['The app directory and file routing.', 'Server vs client components.', 'Data fetching and cache control.', 'SSR, SSG, ISR, CSR and streaming.', 'Server Actions and route handlers with validation and auth.', 'Middleware, metadata, images and fonts.', 'Deploying with Vercel or Docker standalone.'], mistakes: ['Putting use client at the top of everything.', 'Secrets in NEXT_PUBLIC_ variables.', 'Trusting middleware alone for authorisation.', 'Fetch waterfalls instead of parallel requests.'], next: `<p>Back to tooling: <a href="#fe-tooling-overview">Build Tools &amp; Performance</a>.</p>` })
};
S.react = [
  { t: 'Infinite re-render loop', s: 'A page freezes and the console says "Too many re-renders".', h: ['A setter is called during render, or an effect updates a value it depends on with no condition.', 'Move the update into an event handler, or fix the effect\'s dependencies.', 'If the value can be computed from props/state, compute it instead of storing it.'] },
  { t: 'Wrong row deleted', s: 'Deleting the second task removes the text of the third.', h: ['The list uses the array index as key.', 'Use the task id as key.'] }
];
S.nextjs = [
  { t: 'Data looks stale after saving', s: 'A user adds a task with a Server Action, but the list still shows the old data.', h: ['The page was cached.', 'Call revalidatePath(\'/tasks\') at the end of the action.', 'For pages that must always be fresh, fetch with cache: \'no-store\'.'] },
  { t: 'Secret leaked to the browser', s: 'An API key appears in the browser\'s JavaScript bundle.', h: ['It was named NEXT_PUBLIC_API_KEY, so it was bundled.', 'Rotate the key immediately.', 'Rename it without the prefix and use it only in server code.'] }
];

})(window.SCHOOL_DEEP);
