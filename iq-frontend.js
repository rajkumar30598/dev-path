/* iq-frontend.js: interview questions for angular, rxjs, react, nextjs, fe-tooling, browser, pwa, realtime, ngrx, design-systems, microfrontends, vue-svelte, mobile. */
(function (I) {
I.angular = [
  { q: 'What is a component in Angular?', lv: 'beg',
    a: 'A component is a TypeScript class with a template and styles that controls one piece of the screen. The <code>@Component</code> decorator connects the class to its HTML and gives it a selector, so you can use it like a custom HTML tag. Apps are a tree of components, which keeps each piece small and reusable.',
    pts: ['Class holds data and logic; the template shows it.', 'The selector (for example <code>app-user-card</code>) is how other templates use it.', 'Data goes in through inputs and comes out through outputs.'],
    code: { l: 'ts', c: `@Component({
  selector: 'app-hello',
  template: \`<h1>Hello {{ name() }}</h1>\`,
})
export class HelloComponent {
  name = input('world');
}` },
    fu: ['What is the difference between a component and a directive?', 'A component is a directive with its own template. A directive only adds behaviour to an existing element.'],
    see: 'angular-components' },
  { q: 'What are standalone components, and why are they the default now?', lv: 'beg', top: true,
    a: 'A standalone component lists what it needs (other components, directives, pipes) directly in its own <code>imports</code> array, so it does not need an NgModule. Since Angular 19 components are standalone by default. It removes a layer of boilerplate, makes dependencies easy to see, and makes lazy loading a single component simple.',
    pts: ['No NgModule needed; each component declares its own imports.', 'The app starts with <code>bootstrapApplication</code> and providers like <code>provideRouter</code>.', 'Easier lazy loading with <code>loadComponent</code>.'],
    fu: ['Can standalone components and NgModules live in the same app?', 'Yes. You can import a standalone component into an NgModule and import NgModules into a standalone component, so you can migrate step by step.'],
    bad: 'Saying NgModules are removed. They still work; they are just no longer needed for most apps.',
    see: 'angular-structure' },
  { q: 'Name the main lifecycle hooks and say when each one runs.', lv: 'beg',
    a: '<code>ngOnChanges</code> runs when an input value changes, <code>ngOnInit</code> runs once after the first inputs are set, <code>ngAfterViewInit</code> runs once the component view and its children are ready, and <code>ngOnDestroy</code> runs just before Angular removes the component. Most real code uses <code>ngOnInit</code> for setup and <code>ngOnDestroy</code> (or <code>DestroyRef</code>) for cleanup.',
    pts: ['Do setup that needs inputs in <code>ngOnInit</code>, not the constructor.', 'Use <code>ngAfterViewInit</code> when you need a <code>viewChild</code> element.', 'Clean up timers and subscriptions in <code>ngOnDestroy</code>.'],
    fu: ['Why not do the setup in the constructor?', 'Inputs are not set yet in the constructor. Keep the constructor for injecting dependencies.'],
    bad: 'Listing all eight hooks from memory without saying what each is for. Interviewers want to hear when you would use them.',
    see: 'angular-lifecycle' },
  { q: 'How do a parent and child component share data?', lv: 'beg',
    a: 'The parent passes data down with inputs, and the child sends events up with outputs. In modern Angular you write <code>input()</code> and <code>output()</code> functions; <code>model()</code> gives two-way binding. For components that are far apart, use a shared service instead of passing data through many layers.',
    pts: ['Data down with <code>[value]="..."</code>, events up with <code>(changed)="..."</code>.', '<code>input()</code> returns a signal, so the child can use it in <code>computed</code>.', 'Use a service for siblings or distant components.'],
    code: { l: 'ts', c: `// child
export class Rating {
  stars = input.required<number>();
  rated = output<number>();
}
// parent template
// <app-rating [stars]="4" (rated)="save($event)" />` },
    see: 'angular-communication' },
  { q: 'What is dependency injection in Angular and why is it useful?', lv: 'beg', top: true,
    a: 'Dependency injection means a class asks for the things it needs, and Angular creates and hands them over. You mark a service with <code>@Injectable</code> and get it with <code>inject()</code> or the constructor. This keeps classes loosely coupled, lets many components share one instance, and makes testing easy because you can swap in a fake.',
    pts: ['<code>providedIn: \'root\'</code> gives one shared instance for the whole app.', 'Injectors form a tree: component, route and root level.', 'In tests you replace a real service with a mock provider.'],
    code: { l: 'ts', c: `@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<string[]>([]);
}

export class CartBadge {
  private cart = inject(CartService);
  count = computed(() => this.cart.items().length);
}` },
    bad: 'Saying DI is "just a way to create objects". The main points are sharing, decoupling and testability.',
    see: 'angular-services' },
  { q: 'What are signals in Angular?', lv: 'beg', top: true,
    a: 'A signal is a value wrapper that tells Angular when it changes. You read it by calling it, like <code>count()</code>, and change it with <code>set</code> or <code>update</code>. Angular tracks which templates and <code>computed</code> values read a signal, so it can update exactly those parts of the screen.',
    pts: ['<code>signal</code> holds state, <code>computed</code> derives state, <code>effect</code> runs side effects.', 'Reading a signal in a template makes that view update when it changes.', 'Signals are synchronous and always have a current value.'],
    code: { l: 'ts', c: `count = signal(0);
double = computed(() => this.count() * 2);

increment() {
  this.count.update(c => c + 1);
}` },
    fu: ['How are signals different from an RxJS BehaviorSubject?', 'Both hold a current value, but signals need no subscribe or unsubscribe, track dependencies automatically and are built for UI state. RxJS is better for streams of events over time.'],
    see: 'angular-signals' },
  { q: 'What is the difference between template-driven and reactive forms?', lv: 'beg',
    a: 'Template-driven forms are built in the HTML with <code>ngModel</code>, and Angular creates the form model for you. Reactive forms are built in the TypeScript class with <code>FormGroup</code> and <code>FormControl</code>, and the template just binds to them. Reactive forms are typed, easier to test and better for complex or dynamic forms, so most teams prefer them.',
    pts: ['Template-driven: quick, good for small forms.', 'Reactive: explicit, typed, easy to add dynamic fields and custom validators.', 'Both track state like <code>valid</code>, <code>dirty</code> and <code>touched</code>.'],
    code: { l: 'ts', c: `form = new FormGroup({
  email: new FormControl('', { nonNullable: true,
    validators: [Validators.required, Validators.email] }),
});` },
    see: 'angular-forms' },
  { q: 'How does routing work in Angular, and what is lazy loading?', lv: 'beg',
    a: 'The router maps URL paths to components and shows the matching one inside <code>&lt;router-outlet&gt;</code>. Lazy loading means a route loads its code only when the user first visits it, using <code>loadComponent</code> or <code>loadChildren</code>. This makes the first download smaller, so the app starts faster.',
    pts: ['Routes are an array of <code>{ path, component }</code> objects.', 'Use <code>routerLink</code> for links so the page does not reload.', 'Lazy routes become separate JavaScript chunks.'],
    code: { l: 'ts', c: `export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'admin',
    loadComponent: () => import('./admin/admin-page').then(m => m.AdminPage) },
];` },
    see: 'angular-routing' },
  { q: 'How does change detection work with Zone.js?', lv: 'int', top: true,
    a: 'Zone.js patches browser APIs like events, timers and HTTP, so Angular knows when some async work has finished. After each one, Angular checks the component tree from the top and updates any binding whose value changed. It is simple to use, but it can check many components that did not change.',
    pts: ['Triggers: DOM events, timers, promises, XHR/fetch.', 'Default strategy checks every component on each cycle.', 'OnPush and signals reduce how much gets checked.'],
    fu: ['What causes "ExpressionChangedAfterItHasBeenCheckedError"?', 'A binding value changed during the check itself, often by setting state in <code>ngAfterViewInit</code>. Angular checks twice in dev mode to catch this.'],
    see: 'angular-change-detection' },
  { q: 'What does OnPush change detection do, and when does an OnPush component update?', lv: 'int', top: true,
    a: 'OnPush tells Angular to skip a component unless something relevant happened. The component is checked when an input gets a new reference, when an event fires inside it, when a signal it reads in the template changes, or when the async pipe gets a new value. It makes big apps faster but needs immutable data.',
    pts: ['Mutating an object in place does not trigger an update; pass a new object.', 'Signals read in the template work well with OnPush.', '<code>markForCheck()</code> is the manual escape hatch.'],
    code: { l: 'ts', c: `@Component({
  selector: 'app-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`@for (u of users(); track u.id) { <p>{{ u.name }}</p> }\`,
})
export class UserList {
  users = input.required<User[]>();
}
// parent: this.users = [...this.users, newUser]; // new array, so it updates` },
    bad: 'Saying OnPush means "the component never updates". It updates, but only for specific triggers.',
    see: 'angular-change-detection' },
  { q: 'What is the difference between <code>computed</code> and <code>effect</code>, and when should you avoid <code>effect</code>?', lv: 'int',
    a: '<code>computed</code> derives a new value from other signals and is lazy and cached. <code>effect</code> runs code for its side effects whenever the signals it reads change. Avoid using <code>effect</code> to copy one signal into another; use <code>computed</code> or <code>linkedSignal</code> for that. Effects are for things outside Angular state, like logging, localStorage or a chart library.',
    pts: ['computed: pure, returns a value, read-only.', 'effect: side effects, runs asynchronously after changes.', 'Setting signals inside effects often causes extra cycles and bugs.'],
    code: { l: 'ts', c: `total = computed(() => this.items().reduce((s, i) => s + i.price, 0));

constructor() {
  effect(() => localStorage.setItem('cart', JSON.stringify(this.items())));
}` },
    fu: ['What is <code>linkedSignal</code>?', 'A writable signal that resets from a source signal when the source changes, for example a selected item that resets when the list changes.'],
    see: 'angular-signals-deep' },
  { q: 'What are route guards and resolvers?', lv: 'int',
    a: 'A guard is a function that decides if navigation may happen, for example <code>canActivate</code> to check login or <code>canDeactivate</code> to warn about unsaved changes. A resolver loads data before the route opens. Modern Angular uses plain functions with <code>inject()</code> instead of guard classes.',
    pts: ['A guard returns true, false, or a <code>UrlTree</code> to redirect.', 'Guards are UX, not security; the server must still check permissions.', 'Resolvers delay navigation, so many teams show a loading state in the page instead.'],
    code: { l: 'ts', c: `export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};

{ path: 'admin', component: AdminPage, canActivate: [authGuard] }` },
    bad: 'Saying a guard protects data. Anyone can call the API directly, so the backend must check too.',
    see: 'angular-routing-deep' },
  { q: 'How do you avoid memory leaks from subscriptions in an Angular component?', lv: 'int',
    a: 'Do not subscribe by hand when you can avoid it: use the <code>async</code> pipe or <code>toSignal</code>, which clean up automatically. When you must subscribe, add <code>takeUntilDestroyed()</code> so the subscription ends when the component is destroyed. HTTP calls complete by themselves, but long-lived streams like router events, intervals and store selects do not.',
    pts: ['async pipe and toSignal unsubscribe for you.', '<code>takeUntilDestroyed()</code> uses <code>DestroyRef</code> under the hood.', 'Leaks show up as handlers running for components that are gone.'],
    code: { l: 'ts', c: `export class Clock {
  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(t => console.log(t));
  }
}` },
    fu: ['Why does <code>takeUntilDestroyed()</code> fail inside <code>ngOnInit</code>?', 'It needs an injection context. Call it in the constructor or a field initialiser, or pass a <code>DestroyRef</code> to it.'],
    see: 'angular-injection-context' },
  { q: 'What are HTTP interceptors used for?', lv: 'int',
    a: 'An interceptor sits between your code and every HTTP request, so it can change requests and responses in one place. Common uses are adding an auth token, showing a global loading indicator, logging, retrying and handling 401 errors. In modern Angular they are functions registered with <code>provideHttpClient(withInterceptors([...]))</code>.',
    pts: ['Requests are immutable; use <code>req.clone()</code> to change them.', 'Order matters: interceptors run in the order you list them.', 'Keeps cross-cutting logic out of every service.'],
    code: { l: 'ts', c: `export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  return next(token
    ? req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } })
    : req);
};` },
    see: 'angular-http' },
  { q: 'What is the difference between <code>providedIn: \'root\'</code> and providing a service in a component?', lv: 'int',
    a: '<code>providedIn: \'root\'</code> creates one instance for the whole app, and it is tree-shakable, so it is dropped if unused. Listing a service in a component\'s <code>providers</code> creates a new instance for that component and its children, and it is destroyed with the component. Use component-level providers when each instance needs its own state, like a form wizard.',
    pts: ['Root: singleton, app-wide shared state.', 'Component: one instance per component, scoped and cleaned up.', 'Route providers give one instance per lazy route area.'],
    fu: ['What happens if a service is in root and also in a component\'s providers?', 'The component and its children get their own new instance; the rest of the app uses the root one.'],
    see: 'angular-di-deep' },
  { q: 'What does <code>@defer</code> do?', lv: 'int',
    a: '<code>@defer</code> wraps part of a template so its components load later in a separate chunk, for example when the block scrolls into view or the user interacts. You can show a <code>@placeholder</code> and <code>@loading</code> state. It cuts the initial bundle without setting up a lazy route.',
    pts: ['Triggers: <code>on viewport</code>, <code>on idle</code> (default), <code>on interaction</code>, <code>on timer</code>, <code>when</code> a condition.', 'Only standalone components used inside the block get split out.', 'With SSR it also powers incremental hydration.'],
    code: { l: 'html', c: `@defer (on viewport) {
  <app-comments [postId]="id" />
} @placeholder {
  <p>Comments</p>
} @loading (minimum 300ms) {
  <app-spinner />
}` },
    see: 'angular-defer' },
  { q: 'What is zoneless Angular, and what changes when you remove Zone.js?', lv: 'adv',
    a: 'Zoneless Angular runs without Zone.js. Instead of checking after every async task, Angular only runs change detection when it is told something changed: a signal update, a template event, the async pipe, or <code>markForCheck()</code>. It is stable since Angular 20 and the default for new apps in recent versions. You get smaller bundles, fewer wasted checks and cleaner stack traces.',
    pts: ['Enable it with <code>provideZonelessChangeDetection()</code>.', 'Code that sets plain fields in a <code>setTimeout</code> or a third-party callback will no longer update the view; use signals.', 'OnPush plus signals is the easy path to zoneless.'],
    bad: 'Saying you can just remove Zone.js from any app. Old code that relies on automatic checks after timers or promises will silently stop updating.',
    see: 'angular-change-detection' },
  { q: 'How does server-side rendering and hydration work in Angular?', lv: 'adv',
    a: 'With SSR the server renders the page to HTML, so users and search engines see content quickly. Hydration then lets the browser reuse that HTML and attach event listeners instead of rebuilding the DOM. Incremental hydration goes further: <code>@defer</code> blocks with hydrate triggers stay as static HTML until needed, and event replay captures clicks made before the code is ready.',
    pts: ['Better first paint and SEO; more server work.', 'Avoid direct <code>window</code> or <code>document</code> access; use <code>afterNextRender</code> or check the platform.', 'Use transfer state (HttpClient caching) so the browser does not repeat the server\'s requests.'],
    fu: ['What causes a hydration mismatch?', 'The server HTML and the first browser render differ, for example because of dates, random values, or code that changes the DOM directly.'],
    see: 'angular-ssr' },
  { q: 'How do signals and RxJS work together in Angular?', lv: 'adv',
    a: 'Use signals for state that has a current value, like UI state and derived values. Use RxJS for events over time, like typing, websockets, and cancelling HTTP calls. <code>toSignal</code> turns an Observable into a signal for the template, and <code>toObservable</code> turns a signal into a stream so you can use operators like <code>debounceTime</code> and <code>switchMap</code>.',
    pts: ['toSignal subscribes and unsubscribes for you.', 'toSignal needs an initial value or returns <code>undefined</code> until the first emission.', '<code>resource</code> and <code>httpResource</code> load async data into signals.'],
    code: { l: 'ts', c: `query = signal('');
results = toSignal(
  toObservable(this.query).pipe(
    debounceTime(300),
    switchMap(q => this.api.search(q)),
  ),
  { initialValue: [] },
);` },
    see: 'angular-signals-deep' },
  { q: 'A page in your Angular app feels slow. How would you find and fix the problem?', lv: 'adv',
    a: 'First measure: use Angular DevTools profiler to see which components run change detection most and take longest, and Chrome Performance for long tasks. Common fixes are OnPush and signals, <code>track</code> by id in <code>@for</code>, moving heavy work out of templates into <code>computed</code> or pure pipes, virtual scrolling for long lists, and <code>@defer</code> or lazy routes for heavy parts.',
    pts: ['Measure before changing anything.', 'Function calls in templates run on every check.', 'Bundle size problems: check with a bundle analyzer and lazy load.'],
    bad: 'Jumping straight to "add OnPush everywhere" without measuring. The real problem may be a big bundle or a slow API.',
    see: 'angular-performance' },
];

I.rxjs = [
  { q: 'What is the difference between an Observable and a Promise?', lv: 'beg', top: true,
    a: 'A Promise gives one value in the future and starts running as soon as it is created. An Observable can give zero, one or many values over time, does nothing until someone subscribes, and can be cancelled by unsubscribing. Observables also come with operators to transform, combine and retry streams.',
    pts: ['Promise: eager, one value, not cancellable.', 'Observable: lazy, many values, cancellable.', 'Use Observables for events, typing, websockets; a Promise is fine for a single async result.'],
    fu: ['Can you convert between them?', 'Yes. <code>from(promise)</code> makes an Observable, and <code>firstValueFrom(obs$)</code> or <code>lastValueFrom(obs$)</code> makes a Promise.'],
    bad: 'Saying Observables are "just better Promises". They solve a different problem: streams over time.',
    see: 'rxjs-observables' },
  { q: 'What happens if you create an Observable but never subscribe to it?', lv: 'beg',
    a: 'Nothing happens. Most Observables are lazy, so the code inside, such as an HTTP request, only runs when something subscribes. This is why an Angular <code>http.get()</code> without <code>subscribe</code>, the async pipe or <code>toSignal</code> sends no request.',
    pts: ['Each subscriber starts its own run of a cold Observable.', 'Two subscriptions to <code>http.get()</code> send two requests.'],
    code: { l: 'ts', c: `const req$ = this.http.get('/api/user'); // no request yet
req$.subscribe(u => console.log(u));      // request sent now` },
    see: 'rxjs-observables' },
  { q: 'What does <code>pipe</code> do, and what is an operator?', lv: 'beg',
    a: 'An operator is a function that takes an Observable and returns a new Observable, like <code>map</code>, <code>filter</code> or <code>debounceTime</code>. <code>pipe</code> chains operators so each value flows through them in order. The source is not changed; you get a new stream.',
    pts: ['Operators are pure and composable.', 'Order matters: <code>filter</code> then <code>map</code> is different from <code>map</code> then <code>filter</code>.'],
    code: { l: 'ts', c: `clicks$.pipe(
  filter(e => e.shiftKey),
  map(e => e.clientX),
).subscribe(x => console.log(x));` },
    see: 'rxjs-operators' },
  { q: 'What is a Subject, and how do Subject, BehaviorSubject and ReplaySubject differ?', lv: 'beg', top: true,
    a: 'A Subject is both an Observable and an observer, so you can push values into it with <code>next()</code> and many subscribers receive them. A plain Subject gives late subscribers nothing from the past. A BehaviorSubject needs a starting value and gives new subscribers the latest value. A ReplaySubject replays the last N values.',
    pts: ['Subject: event bus, no memory.', 'BehaviorSubject: current state, has <code>.value</code>.', 'ReplaySubject(n): remembers the last n values.', 'Subjects are hot and multicast: all subscribers share the same values.'],
    code: { l: 'ts', c: `const user$ = new BehaviorSubject<User | null>(null);
user$.next({ name: 'Asha' });
user$.subscribe(u => console.log(u)); // logs Asha right away` },
    see: 'rxjs-subjects' },
  { q: 'Why do you need to unsubscribe, and how do you do it?', lv: 'beg', top: true,
    a: 'A subscription to a long-lived stream keeps running, and keeps your callback and component in memory, until it completes or you unsubscribe. That causes memory leaks and duplicate work. Prefer the async pipe or <code>toSignal</code>, or use operators like <code>takeUntilDestroyed</code>, <code>take(1)</code> or <code>takeUntil</code> so the stream ends by itself.',
    pts: ['Streams that complete (like one HTTP call) clean up on their own.', 'Intervals, DOM events, Subjects and store selects do not complete.', 'Declarative completion is cleaner than storing many Subscription objects.'],
    bad: 'Saying "I always unsubscribe from everything manually in ngOnDestroy". It works but is error-prone; mention the async pipe and takeUntilDestroyed.',
    see: 'rxjs-cleanup' },
  { q: 'What is the difference between hot and cold Observables?', lv: 'int', top: true,
    a: 'A cold Observable starts a new, separate run for each subscriber, like <code>http.get()</code> sending one request per subscriber. A hot Observable produces values whether or not anyone listens, and all subscribers share them, like mouse clicks or a Subject. You can make a cold one shared with <code>share</code> or <code>shareReplay</code>.',
    pts: ['Cold: one producer per subscriber.', 'Hot: one shared producer; late subscribers miss earlier values.', 'Duplicate HTTP calls usually mean a cold stream with several subscribers.'],
    fu: ['You see the same request sent three times. Why?', 'Three subscribers on a cold Observable, for example three async pipes on the same <code>http.get()</code>. Add <code>shareReplay(1)</code> or subscribe once.'],
    see: 'rxjs-hot-cold' },
  { q: 'Explain switchMap, mergeMap, concatMap and exhaustMap. When do you use each?', lv: 'int', top: true,
    a: 'All four map each value to an inner Observable and flatten the result; they differ in what they do when a new value comes while an inner one is still running. <code>switchMap</code> cancels the old one, <code>mergeMap</code> runs them all in parallel, <code>concatMap</code> queues them in order, and <code>exhaustMap</code> ignores new values until the current one finishes.',
    pts: ['switchMap: search box, route params (only the latest matters).', 'mergeMap: independent parallel work, like uploading several files.', 'concatMap: order matters, like saving edits one by one.', 'exhaustMap: ignore double clicks on a login or submit button.'],
    code: { l: 'ts', c: `saveClicks$.pipe(
  exhaustMap(() => this.api.save(this.form.value)),
).subscribe();` },
    bad: 'Using switchMap for saves. A second click cancels the first request in the browser, but the server may still have processed it.',
    see: 'rxjs-flattening' },
  { q: 'How would you build a search box that calls an API as the user types?', lv: 'int',
    a: 'Take the input value stream, wait for a pause with <code>debounceTime</code>, skip repeats with <code>distinctUntilChanged</code>, and call the API with <code>switchMap</code> so older requests are cancelled. Handle errors inside the <code>switchMap</code> so one failed request does not stop the search box.',
    pts: ['debounceTime reduces requests.', 'switchMap prevents old results from overwriting newer ones.', 'catchError on the inner request keeps the outer stream alive.'],
    code: { l: 'ts', c: `results$ = this.query.valueChanges.pipe(
  debounceTime(300),
  map(q => q.trim()),
  distinctUntilChanged(),
  filter(q => q.length > 1),
  switchMap(q => this.api.search(q).pipe(
    catchError(() => of([])),
  )),
);` },
    see: 'rxjs-filtering-timing' },
  { q: 'How do you handle errors in RxJS, and why does the placement of <code>catchError</code> matter?', lv: 'int',
    a: 'When an error reaches a stream, that stream stops and sends no more values. If you put <code>catchError</code> on the outer stream, you recover once but the outer stream is finished, so for example clicks stop working. Put <code>catchError</code> inside the inner Observable of a <code>switchMap</code> or <code>mergeMap</code>, so only that one request fails and the outer stream keeps going.',
    pts: ['An error is a terminal event, like complete.', 'catchError must return a replacement Observable, like <code>of(fallback)</code> or <code>EMPTY</code>.', '<code>retry</code> resubscribes before you give up.'],
    code: { l: 'ts', c: `clicks$.pipe(
  switchMap(() => this.api.load().pipe(
    catchError(err => { this.showError(err); return EMPTY; }),
  )),
).subscribe(data => this.render(data));` },
    see: 'rxjs-errors-sharing' },
  { q: 'What is the difference between combineLatest, forkJoin and withLatestFrom?', lv: 'int',
    a: '<code>forkJoin</code> waits for all sources to complete and gives their last values once, like <code>Promise.all</code>. <code>combineLatest</code> emits every time any source emits, after each source has emitted at least once. <code>withLatestFrom</code> emits only when the main source emits, adding the latest value from the other.',
    pts: ['forkJoin: several HTTP calls in parallel.', 'combineLatest: filters plus data that both change.', 'withLatestFrom: on click, read the current state.', 'forkJoin never emits if one source never completes.'],
    see: 'rxjs-combining' },
  { q: 'Why do services often keep a private BehaviorSubject and expose <code>asObservable()</code>?', lv: 'int',
    a: 'The BehaviorSubject holds the current state, and only the service should be able to change it. Exposing it with <code>asObservable()</code> lets components read and subscribe but not call <code>next()</code>, so all changes go through service methods. Today many Angular teams use a private writable signal and expose <code>asReadonly()</code> for the same reason.',
    pts: ['One place that changes state makes bugs easier to find.', 'Components subscribe; the service owns writes.'],
    code: { l: 'ts', c: `private readonly _items = new BehaviorSubject<Item[]>([]);
readonly items$ = this._items.asObservable();

add(item: Item) {
  this._items.next([...this._items.value, item]);
}` },
    see: 'rxjs-subjects' },
  { q: 'What does <code>shareReplay</code> do, and what is the risk with it?', lv: 'adv',
    a: '<code>shareReplay(n)</code> shares one subscription to the source between all subscribers and replays the last n values to new subscribers. It is great for caching an HTTP result. The risk is that with the default settings it keeps the source subscription alive after all subscribers leave, which can leak an infinite stream. Use <code>shareReplay({ bufferSize: 1, refCount: true })</code> for streams that should stop when nobody listens.',
    pts: ['share: shares but no replay.', 'shareReplay(1): shared and remembers the latest value.', 'refCount: true unsubscribes from the source when the count reaches zero.'],
    code: { l: 'ts', c: `config$ = this.http.get<Config>('/api/config').pipe(
  shareReplay({ bufferSize: 1, refCount: true }),
);` },
    fu: ['If the cached HTTP call fails, does shareReplay cache the error?', 'No. On error the shared subscription is reset, so the next subscriber tries again.'],
    see: 'rxjs-hot-cold' },
  { q: 'How would you retry a failed request with a delay that grows each time?', lv: 'adv',
    a: 'Use <code>retry</code> with a <code>count</code> and a <code>delay</code> function. The delay function receives the error and the retry number, and returns a <code>timer</code>; you can double the wait each time and only retry errors that make sense, like network errors or 503, but not 400 or 401.',
    pts: ['Exponential backoff avoids flooding a struggling server.', 'Add random jitter so many clients do not retry at the same moment.', 'Only retry idempotent requests unless the API supports safe retries.'],
    code: { l: 'ts', c: `this.http.get('/api/data').pipe(
  retry({
    count: 3,
    delay: (err, n) => err.status >= 500
      ? timer(2 ** n * 500)
      : throwError(() => err),
  }),
);` },
    see: 'rxjs-errors-sharing' },
  { q: 'What is wrong with subscribing inside another subscribe?', lv: 'adv',
    a: 'Nested subscribes break cancellation and error handling: the inner subscription is not cancelled when the outer value changes, errors are handled in two places, and you can get race conditions where an old response arrives last. Use a flattening operator like <code>switchMap</code> instead so there is one stream and one subscription.',
    pts: ['Inner subscriptions leak because nothing unsubscribes them.', 'Old responses can overwrite new ones.', 'Flattening operators make the concurrency rule explicit.'],
    code: { l: 'ts', c: `// bad
route.params.subscribe(p =>
  this.api.load(p.id).subscribe(d => this.data = d));

// good
route.params.pipe(
  switchMap(p => this.api.load(p.id)),
).subscribe(d => this.data = d);` },
    see: 'rxjs-pitfalls' },
  { q: 'How do you test code that uses time-based RxJS operators?', lv: 'adv',
    a: 'Use marble testing with <code>TestScheduler</code>. You describe streams as text diagrams, like <code>\'-a--b|\'</code>, and the scheduler runs virtual time, so a <code>debounceTime(300)</code> test finishes instantly and is fully predictable. For simpler cases, fake timers in Jest or Vitest also work.',
    pts: ['Each dash is one frame of virtual time; <code>|</code> is complete, <code>#</code> is error.', 'No real waiting, no flaky tests.', 'Test behaviour, not every operator.'],
    code: { l: 'ts', c: `testScheduler.run(({ cold, expectObservable }) => {
  const input = cold('a 100ms b', { a: 1, b: 2 });
  expectObservable(input.pipe(map(x => x * 10)))
    .toBe('a 100ms b', { a: 10, b: 20 });
});` },
    see: 'rxjs-marble-testing' },
];

I.react = [
  { q: 'What happens when you update state in a React component?', lv: 'beg',
    a: 'React schedules a re-render of that component. It calls the component function again with the new state, gets a new description of the UI, compares it with the previous one, and then changes only the parts of the real DOM that differ. Children of that component re-render too, unless they are memoized.',
    pts: ['Render means "call the function", not "change the DOM".', 'Updates are batched, so several <code>setState</code> calls cause one render.', 'Re-rendering a parent re-renders its children by default.'],
    fu: ['Does a re-render always change the DOM?', 'No. If the output is the same, React does not touch the DOM. Rendering is the cheap step; DOM work is the expensive one.'],
    see: 'react-state' },
  { q: 'What is the difference between state and props?', lv: 'beg', top: true,
    a: 'Props are inputs a parent passes to a component; the component must not change them. State is data a component owns and changes over time with its setter, like <code>setCount</code>. When either changes, the component re-renders.',
    pts: ['Props flow down, read-only.', 'State is local and private to the component.', 'One component\'s state is often another component\'s props.'],
    code: { l: 'ts', c: `function Counter({ step }: { step: number }) { // step is a prop
  const [count, setCount] = useState(0);         // count is state
  return <button onClick={() => setCount(c => c + step)}>{count}</button>;
}` },
    see: 'react-props' },
  { q: 'Why do list items need a <code>key</code>, and why is the array index a bad key?', lv: 'beg', top: true,
    a: 'Keys tell React which item is which between renders, so it can keep the right state and DOM node for each item when the list changes. If you use the index and items are inserted, removed or sorted, the index now points at a different item, so state like input text or checkbox values can end up on the wrong row. Use a stable id from the data.',
    pts: ['Key must be stable and unique among siblings.', 'Index is fine only for static lists that never reorder.', 'Changing a key on purpose resets a component.'],
    code: { l: 'ts', c: `{todos.map(t => <TodoRow key={t.id} todo={t} />)}` },
    bad: 'Saying keys are "just to remove the console warning". They control identity and state.',
    see: 'react-lists-conditions' },
  { q: 'What are the rules of hooks, and why do they exist?', lv: 'beg',
    a: 'Call hooks only at the top level of a component or custom hook, never inside loops, conditions or nested functions, and only from React functions. React stores hook state by call order, so the order must be the same on every render. If a hook is skipped once, every hook after it gets the wrong state.',
    pts: ['Same hooks, same order, every render.', 'Custom hooks must start with <code>use</code>.', 'The ESLint plugin <code>eslint-plugin-react-hooks</code> catches mistakes.', 'The new <code>use()</code> API is the exception: it can be called inside conditions.'],
    code: { l: 'ts', c: `// wrong
if (user) { const [x, setX] = useState(0); }

// right
const [x, setX] = useState(0);
if (!user) return null;` },
    see: 'react-hooks' },
  { q: 'What is the difference between controlled and uncontrolled inputs?', lv: 'beg',
    a: 'A controlled input gets its value from React state and updates it through <code>onChange</code>, so React is the single source of truth. An uncontrolled input keeps its own value in the DOM, and you read it when needed with a ref or from the form data on submit. Controlled is good for live validation; uncontrolled is simpler and fine for plain forms.',
    pts: ['Controlled: <code>value</code> + <code>onChange</code>.', 'Uncontrolled: <code>defaultValue</code> + ref or <code>FormData</code>.', 'Do not switch a field from uncontrolled to controlled (value going from undefined to a string).'],
    code: { l: 'ts', c: `const [email, setEmail] = useState('');
<input value={email} onChange={e => setEmail(e.target.value)} />

<input name="email" defaultValue="" /> // read with FormData on submit` },
    see: 'react-forms-refs' },
  { q: 'What does "lifting state up" mean?', lv: 'beg',
    a: 'When two components need the same data, you move that state to their closest common parent and pass it down as props, with a callback to change it. This keeps one source of truth so the two components never disagree.',
    pts: ['Avoid copying the same data into two states.', 'If lifting goes too far up, consider composition or context.'],
    fu: ['When would you stop lifting and use context or a store?', 'When many components at different depths need it and passing props through many layers becomes painful.'],
    see: 'react-state' },
  { q: 'What is <code>useEffect</code> for, and what does the cleanup function do?', lv: 'beg', top: true,
    a: '<code>useEffect</code> runs side effects after React has updated the screen, for example subscribing to something, starting a timer, or syncing with a non-React widget. The function you return is the cleanup: React runs it before the effect runs again and when the component unmounts, so you can unsubscribe or clear the timer.',
    pts: ['The dependency array decides when the effect re-runs.', 'Cleanup prevents leaks and duplicate listeners.', 'Effects are for syncing with outside systems, not for computing values.'],
    code: { l: 'ts', c: `useEffect(() => {
  const id = setInterval(() => setSeconds(s => s + 1), 1000);
  return () => clearInterval(id);
}, []);` },
    bad: 'Using an effect to compute a value from props or state. Just calculate it during render.',
    see: 'react-effects' },
  { q: 'You call <code>setCount(count + 1)</code> three times in one click. Why does count only go up by one?', lv: 'beg',
    a: 'Inside one render, <code>count</code> is a fixed value, a snapshot. All three calls compute the same <code>count + 1</code>, and React batches them, so the result is only one more. Use the updater form <code>setCount(c =&gt; c + 1)</code>, which gets the latest pending value each time.',
    pts: ['State is a snapshot per render.', 'The new value shows up on the next render, not right after the setter.', 'Updater functions queue correctly.'],
    code: { l: 'ts', c: `function handleClick() {
  setCount(count + 1);
  setCount(count + 1);       // still uses the old count
  setCount(c => c + 1);      // uses the latest queued value
}` },
    see: 'react-state' },
  { q: 'How does React decide what to update? Explain reconciliation.', lv: 'int',
    a: 'After a render React compares the new element tree with the previous one. If an element at the same position has the same type and key, React keeps the DOM node and component state and only updates changed props. If the type or key changes, React throws the old subtree away, including its state, and builds a new one.',
    pts: ['Same type and key at the same place: update.', 'Different type or key: unmount and mount fresh.', 'Defining a component inside another component creates a new type every render, so its state resets.'],
    fu: ['How would you reset a form when the selected user changes?', 'Give the form <code>key={user.id}</code>. A new key makes React mount a fresh form.'],
    see: 'react-performance' },
  { q: 'What are common <code>useEffect</code> mistakes?', lv: 'int',
    a: 'The big ones are: missing dependencies, which gives stale values; objects or functions created during render as dependencies, which makes the effect run every time; no cleanup; race conditions when fetching, where an old response arrives last; and using effects for derived state or for logic that belongs in an event handler.',
    pts: ['Trust the lint rule for dependencies.', 'Ignore stale responses with a flag or AbortController.', 'If something happens because the user clicked, do it in the click handler.'],
    code: { l: 'ts', c: `useEffect(() => {
  const ctrl = new AbortController();
  fetch(\`/api/users/\${id}\`, { signal: ctrl.signal })
    .then(r => r.json())
    .then(setUser)
    .catch(() => {});
  return () => ctrl.abort(); // cancels when id changes
}, [id]);` },
    see: 'react-effects-edge' },
  { q: 'When do you use <code>useMemo</code>, <code>useCallback</code> and <code>React.memo</code>?', lv: 'int', top: true,
    a: '<code>React.memo</code> skips re-rendering a component when its props are equal. <code>useMemo</code> caches a computed value and <code>useCallback</code> caches a function between renders. They matter together: a memoized child only skips work if the objects and functions you pass it keep the same reference. Use them for measured slow spots, not everywhere; the React Compiler can now add this memoization automatically.',
    pts: ['memo compares props by reference (shallow).', 'useCallback(fn) is the same as useMemo(() =&gt; fn).', 'Memoization has a cost; profile first.'],
    code: { l: 'ts', c: `const Row = memo(function Row({ item, onSelect }: RowProps) { /* ... */ });

const filtered = useMemo(() => items.filter(i => i.match(q)), [items, q]);
const onSelect = useCallback((id: string) => setSelected(id), []);` },
    bad: 'Wrapping every function in useCallback "for performance". Without a memoized child or an effect that depends on it, it does nothing useful.',
    see: 'react-performance' },
  { q: 'Why can React Context cause performance problems, and how do you fix them?', lv: 'int',
    a: 'Every component that reads a context re-renders whenever the context value changes. If you put a big object with frequently changing state into one context, or create a new value object on every render, many components re-render for nothing. Fixes: split contexts by how often they change, memoize the value, keep fast-changing state local, or use a store library with selectors.',
    pts: ['A new object literal as value means a new value every render.', 'Separate state and dispatch into two contexts.', 'Context is great for rarely changing things: theme, user, locale.'],
    code: { l: 'ts', c: `const value = useMemo(() => ({ user, logout }), [user, logout]);
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;` },
    see: 'react-context' },
  { q: 'What is the difference between server state and client state?', lv: 'int',
    a: 'Client state lives only in the browser, like whether a modal is open or form input. Server state is a copy of data owned by the server, so it can go stale, needs loading and error states, caching, refetching and deduplication. Tools like TanStack Query handle server state, while <code>useState</code>, context or a small store handles client state.',
    pts: ['Do not copy server data into a global store by hand.', 'Query libraries give caching, retries, background refetch and invalidation.', 'Most "global state" in apps is really server state.'],
    fu: ['After a mutation, how do you update the list?', 'Invalidate the related query so it refetches, or update the cache directly for an optimistic UI.'],
    see: 'react-state-libs' },
  { q: 'When should you use <code>useRef</code> instead of <code>useState</code>?', lv: 'int',
    a: 'Use a ref for a value you need to keep between renders but that should not cause a re-render when it changes, like a DOM element, a timer id or the previous value. Changing <code>ref.current</code> does not update the screen. If the value is shown in the UI, it must be state.',
    pts: ['Refs are mutable boxes that survive renders.', 'Do not read or write <code>ref.current</code> during render (except to set it once lazily).', 'In React 19 you can pass <code>ref</code> as a normal prop to function components.'],
    see: 'react-forms-refs' },
  { q: 'Why does my effect run twice in development?', lv: 'int',
    a: 'In development, Strict Mode mounts each component, unmounts it, and mounts it again. This runs your effect, then its cleanup, then the effect again, to show you bugs where cleanup is missing. It does not happen in production. The fix is to write correct cleanup, not to turn Strict Mode off.',
    pts: ['Development only.', 'A correct effect behaves the same after mount, cleanup, mount.', 'Duplicate requests in dev are fine if you cancel or ignore the first.'],
    bad: 'Removing Strict Mode or adding a "has run" ref to stop the second call. That hides the real bug.',
    see: 'react-effects-edge' },
  { q: 'What is Suspense and what is it used for?', lv: 'int',
    a: 'Suspense lets you show a fallback, like a spinner, while part of the tree is not ready. It works with <code>React.lazy</code> for code splitting, with data libraries and frameworks that support it, and with the <code>use()</code> API reading a promise. You place Suspense boundaries where loading states make sense, instead of handling loading in every component.',
    pts: ['Pair with an Error Boundary for failures.', 'Nested boundaries let parts of the page appear as they are ready.', 'Server rendering can stream HTML for each boundary.'],
    code: { l: 'ts', c: `const Chart = lazy(() => import('./Chart'));

<Suspense fallback={<Spinner />}>
  <Chart data={data} />
</Suspense>` },
    see: 'react-suspense-errors' },
  { q: 'What problem do custom hooks solve?', lv: 'int',
    a: 'A custom hook is a function starting with <code>use</code> that calls other hooks. It lets you reuse stateful logic, like reading window size or subscribing to an online status, across components. Each component that calls it gets its own separate state; the logic is shared, not the data.',
    pts: ['Replaces old patterns like HOCs and render props for logic reuse.', 'Name it for what it does, like <code>useOnlineStatus</code>.'],
    code: { l: 'ts', c: `function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}` },
    see: 'react-hooks' },
  { q: 'What are transitions, and when would you use <code>useTransition</code>?', lv: 'adv',
    a: 'A transition marks a state update as not urgent. React keeps the UI responsive to urgent updates, like typing, and can interrupt the slow, non-urgent render. Use it when an update causes heavy rendering, like filtering a big list or switching tabs, so input does not freeze. <code>isPending</code> lets you show that work is in progress.',
    pts: ['Urgent: typing, clicking. Non-urgent: showing results.', '<code>useDeferredValue</code> is the same idea for a value you receive.', 'It does not make the render faster; it makes it interruptible.'],
    code: { l: 'ts', c: `const [isPending, startTransition] = useTransition();

function onTab(next: string) {
  startTransition(() => setTab(next));
}` },
    see: 'react-concurrent' },
  { q: 'What are React Server Components?', lv: 'adv', top: true,
    a: 'Server Components run only on the server, at build time or per request, and send their rendered result to the browser, not their code. They can read databases or files directly and add zero JavaScript to the bundle. Client Components, marked with <code>\'use client\'</code>, run in the browser and handle state and events. You use them through a framework like Next.js.',
    pts: ['Server: data access, no state, no effects, no event handlers.', 'Client: interactivity, hooks, browser APIs.', 'Props from server to client must be serializable.', 'Not the same as SSR: SSR renders HTML; RSC decides where components run.'],
    fu: ['Can a Client Component import a Server Component?', 'Not directly. But a Server Component can pass another Server Component to it as <code>children</code>.'],
    bad: 'Saying Server Components are just SSR. Client Components are also server-rendered to HTML; the difference is that Server Component code never ships to the browser.',
    see: 'react-react19' },
  { q: 'What are Actions in React 19?', lv: 'adv',
    a: 'An Action is an async function used for a data change, usually passed to a form\'s <code>action</code> prop or run inside a transition. React tracks its pending state, errors and form reset for you. <code>useActionState</code> gives you the result and a pending flag, <code>useFormStatus</code> lets a button know the form is submitting, and <code>useOptimistic</code> shows the expected result right away.',
    pts: ['Less hand-written loading and error state.', 'Works with Server Functions in frameworks.', 'Forms reset automatically after a successful action.'],
    code: { l: 'ts', c: `const [error, submit, isPending] = useActionState(
  async (_prev: string | null, form: FormData) => {
    const res = await saveName(form.get('name'));
    return res.ok ? null : 'Could not save';
  },
  null,
);
<form action={submit}>
  <input name="name" />
  <button disabled={isPending}>Save</button>
  {error && <p>{error}</p>}
</form>` },
    see: 'react-react19' },
  { q: 'What does the <code>use()</code> API do?', lv: 'adv',
    a: '<code>use()</code> reads the value of a promise or a context during render. With a promise, the component suspends until it resolves, so the nearest Suspense shows its fallback, and errors go to the nearest Error Boundary. Unlike hooks, it can be called inside conditions and loops.',
    pts: ['The promise should come from a cache or a Server Component, not be created fresh each render.', 'Can replace <code>useContext</code> and be used conditionally.'],
    bad: 'Creating the promise inside the same component that calls use() on it. A new promise each render means it suspends forever.',
    see: 'react-react19' },
  { q: 'A React screen feels slow. How do you find and fix the cause?', lv: 'adv',
    a: 'Measure first with the React DevTools Profiler to see which components render, how often and why, and with the browser Performance panel for long tasks. Common causes are a parent re-rendering a big tree, context values changing too often, unstable props breaking memo, heavy work during render and very long lists. Fixes: move state down, split context, memoize or use the React Compiler, virtualize lists and use transitions.',
    pts: ['"Highlight updates" in DevTools shows what re-renders.', 'Virtualize lists with thousands of rows.', 'Check bundle size and network too, not only rendering.'],
    bad: 'Adding memo and useCallback everywhere without profiling.',
    see: 'react-tools' },
];

I.nextjs = [
  { q: 'What is Next.js, and what does it add on top of React?', lv: 'beg',
    a: 'Next.js is a React framework. It adds file-based routing, server rendering and static generation, Server Components, data caching, API endpoints (route handlers), image and font optimisation, and a production build setup. React alone is a UI library; Next.js gives you the full app structure.',
    pts: ['Better first load and SEO through server rendering.', 'Backend code can live in the same project.', 'Many decisions are made for you, which is good and limiting.'],
    see: 'nextjs-intro' },
  { q: 'How does routing work in the App Router?', lv: 'beg', top: true,
    a: 'Folders inside the <code>app</code> directory become URL segments, and a <code>page.tsx</code> file makes that segment a page. <code>layout.tsx</code> wraps pages and keeps its state when you navigate between them. Special files like <code>loading.tsx</code>, <code>error.tsx</code> and <code>not-found.tsx</code> add loading and error UI. Dynamic segments use brackets, like <code>[id]</code>.',
    pts: ['<code>app/blog/[slug]/page.tsx</code> serves <code>/blog/anything</code>.', 'Layouts nest and do not re-render on navigation.', 'Use <code>&lt;Link&gt;</code> for client navigation with prefetching.'],
    code: { l: 'text', c: `app/
  layout.tsx          -> wraps every page
  page.tsx            -> /
  blog/
    page.tsx          -> /blog
    [slug]/page.tsx   -> /blog/hello-world` },
    see: 'nextjs-routing' },
  { q: 'What is the difference between Server Components and Client Components in Next.js?', lv: 'beg', top: true,
    a: 'In the App Router every component is a Server Component by default: it runs on the server, can fetch data directly and sends no JavaScript for itself. Add <code>\'use client\'</code> at the top of a file when the component needs state, effects, event handlers or browser APIs. Keep client components small and near the leaves of the tree.',
    pts: ['Server: data fetching, secrets, heavy libraries.', 'Client: interactivity, hooks, <code>window</code>.', '<code>\'use client\'</code> marks a boundary; everything it imports becomes client code too.'],
    code: { l: 'ts', c: `// app/products/page.tsx (Server Component)
export default async function Page() {
  const products = await db.product.findMany();
  return <ProductList items={products} />;
}

// app/products/like-button.tsx
'use client';
export function LikeButton() {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>{liked ? 'Liked' : 'Like'}</button>;
}` },
    bad: 'Putting <code>\'use client\'</code> at the top of the page "to make things work". That sends the whole page to the browser and loses server benefits.',
    see: 'nextjs-server-client' },
  { q: 'Explain SSR, SSG, ISR and CSR.', lv: 'beg', top: true,
    a: 'SSG builds HTML once at build time, which is fastest but can be out of date. SSR renders HTML on every request, so it is always fresh but costs server time. ISR is static HTML that is regenerated in the background after a set time or on demand. CSR renders in the browser with JavaScript, which is fine for private dashboards but slow for first load and SEO.',
    pts: ['Marketing pages and docs: SSG or ISR.', 'Per-user or real-time pages: SSR.', 'In Next.js the choice comes from how a route fetches data, not a page-level setting.'],
    fu: ['How do you make a page revalidate every 60 seconds?', 'Export <code>const revalidate = 60</code> from the route, or fetch with <code>{ next: { revalidate: 60 } }</code>.'],
    see: 'nextjs-rendering' },
  { q: 'What is a route handler?', lv: 'beg',
    a: 'A route handler is a <code>route.ts</code> file that exports functions named after HTTP methods, like <code>GET</code> and <code>POST</code>. It is an API endpoint in your Next.js app, used for webhooks, mobile clients or anything that needs a plain HTTP API. For form submissions from your own UI, Server Actions are often simpler.',
    pts: ['Uses the web <code>Request</code> and <code>Response</code> objects.', 'A folder cannot have both <code>page.tsx</code> and <code>route.ts</code> at the same level.'],
    code: { l: 'ts', c: `// app/api/health/route.ts
export async function GET() {
  return Response.json({ ok: true });
}` },
    see: 'nextjs-route-handlers' },
  { q: 'How do you set page titles and SEO metadata in the App Router?', lv: 'beg',
    a: 'Export a <code>metadata</code> object from a layout or page for static values, or an async <code>generateMetadata</code> function when the values depend on data, like a product name. Next.js puts the right <code>&lt;title&gt;</code> and meta tags into the server-rendered HTML, so search engines and link previews see them.',
    pts: ['Child metadata overrides parent metadata.', 'Use <code>title.template</code> in the root layout for "Page | Site".', '<code>sitemap.ts</code> and <code>robots.ts</code> files generate those files.'],
    code: { l: 'ts', c: `export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product.name, description: product.summary };
}` },
    see: 'nextjs-metadata' },
  { q: 'How does data fetching work in Server Components?', lv: 'int',
    a: 'A Server Component can be an <code>async</code> function and simply <code>await</code> a database call or <code>fetch</code>. There is no <code>useEffect</code> and no loading state in the component; you add a <code>loading.tsx</code> or Suspense boundary instead. Start independent requests in parallel with <code>Promise.all</code> to avoid waterfalls.',
    pts: ['Secrets and database access stay on the server.', 'Sequential awaits create waterfalls.', 'Use React <code>cache()</code> to dedupe the same non-fetch call in one request.'],
    code: { l: 'ts', c: `export default async function Page() {
  const [user, orders] = await Promise.all([getUser(), getOrders()]);
  return <Dashboard user={user} orders={orders} />;
}` },
    see: 'nextjs-data' },
  { q: 'How does caching work in Next.js, and how do you refresh cached data?', lv: 'int', top: true,
    a: 'Since Next.js 15, <code>fetch</code> results are not cached by default; you opt in with <code>cache: \'force-cache\'</code> or <code>next: { revalidate }</code>, and newer versions add the <code>\'use cache\'</code> directive to cache a function or component. To refresh, use time-based revalidation, or call <code>revalidatePath</code> or <code>revalidateTag</code> after a change (in Next.js 16 <code>revalidateTag</code> takes a cache profile such as <code>\'max\'</code> as its second argument, and Server Actions use <code>updateTag</code> to expire a tag immediately).',
    pts: ['Tag your fetches, then revalidate the tag after a write.', 'There is also a client router cache for visited pages.', 'Caching rules changed between versions; check the version a project uses.'],
    code: { l: 'ts', c: `const posts = await fetch('https://api.example.com/posts', {
  next: { revalidate: 3600, tags: ['posts'] },
}).then(r => r.json());

// after creating a post, in a Server Action (Next.js 16):
updateTag('posts');            // expire now; the user sees their own change
// from a webhook or route handler:
revalidateTag('posts', 'max'); // mark stale; refreshed in the background` },
    bad: 'Saying "Next.js caches everything automatically". That was the old default and confused many teams; it is now opt-in.',
    see: 'nextjs-caching-deep' },
  { q: 'What is middleware used for in Next.js?', lv: 'int',
    a: 'Middleware runs before a request reaches a route, so it can redirect, rewrite, set headers or cookies, or block the request. Common uses are redirecting logged-out users, A/B tests and locale detection. Keep it fast and light, because it runs on many requests. In Next.js 16 the file is renamed from <code>middleware.ts</code> to <code>proxy.ts</code>.',
    pts: ['Use the <code>matcher</code> config to limit which paths it runs on.', 'Do not rely on it as the only auth check; check again where data is read.', 'Avoid slow database calls in it.'],
    fu: ['Is a middleware auth check enough?', 'No. Check the session again in the Server Component, Server Action or route handler that reads or changes the data.'],
    see: 'nextjs-middleware' },
  { q: 'What are Server Actions, and what must you be careful about?', lv: 'int',
    a: 'Server Actions are async functions marked with <code>\'use server\'</code> that you can call from forms or client code; Next.js turns them into POST endpoints. They make mutations simple, with no API route to write. But each one is a public endpoint, so you must validate input and check authentication and permissions inside it, every time.',
    pts: ['Validate with a schema like Zod.', 'Check the user inside the action, not only in the UI.', 'Call <code>revalidatePath</code> or <code>revalidateTag</code> after the change.'],
    code: { l: 'ts', c: `'use server';
export async function deletePost(id: string) {
  const session = await auth();
  if (!session) throw new Error('Not signed in');
  await db.post.delete({ where: { id, authorId: session.userId } });
  revalidatePath('/posts');
}` },
    bad: 'Assuming a Server Action is private because it is not linked anywhere in the UI.',
    see: 'nextjs-server-actions' },
  { q: 'What can you pass from a Server Component to a Client Component?', lv: 'int',
    a: 'Only serializable props: strings, numbers, plain objects, arrays, Dates, Maps, Sets and promises, plus JSX and Server Actions. You cannot pass normal functions or class instances, because the data has to travel over the network. Also be careful not to pass secret or private fields, since everything passed ends up in the browser.',
    pts: ['Pass only the fields the client needs.', 'Server Components can be passed as <code>children</code> into Client Components.', 'Use the <code>server-only</code> package to stop server code from being imported on the client.'],
    see: 'nextjs-server-client' },
  { q: 'How do <code>loading.tsx</code> and streaming work?', lv: 'int',
    a: '<code>loading.tsx</code> wraps the page in a Suspense boundary. Next.js sends the layout and the loading UI right away, then streams the page HTML when its data is ready. You can add your own Suspense boundaries so fast parts show first and slow parts stream in later.',
    pts: ['Better perceived speed and Time to First Byte.', '<code>error.tsx</code> is the matching Error Boundary and must be a Client Component.'],
    see: 'nextjs-errors-notfound' },
  { q: 'A page you expected to be static is rendered on every request. Why?', lv: 'adv',
    a: 'A route becomes dynamic when it uses request-time data: <code>cookies()</code>, <code>headers()</code>, <code>searchParams</code>, an uncached <code>fetch</code>, or <code>connection()</code>, either in the page or in anything it renders, including the layout. Check the build output, which marks each route as static or dynamic, then move the dynamic part into a small Suspense-wrapped component or cache the data.',
    pts: ['One <code>cookies()</code> call in a shared layout makes every page under it dynamic.', 'Partial Prerendering keeps a static shell and streams the dynamic holes.', '<code>generateStaticParams</code> pre-builds dynamic routes like <code>[slug]</code>.'],
    see: 'nextjs-request-apis' },
  { q: 'What causes a hydration mismatch error, and how do you fix it?', lv: 'adv',
    a: 'Hydration fails when the HTML from the server differs from what React renders first in the browser. Common causes are dates and times, <code>Math.random()</code>, reading <code>window</code> or <code>localStorage</code> during render, invalid HTML nesting like a <code>&lt;div&gt;</code> inside a <code>&lt;p&gt;</code>, and browser extensions changing the page. Fix by rendering the same output on both sides and moving browser-only values into an effect.',
    pts: ['Render browser-only values after mount with <code>useEffect</code>.', '<code>next/dynamic</code> with <code>ssr: false</code> for components that only work in the browser.', '<code>suppressHydrationWarning</code> is only for small, expected differences like a timestamp.'],
    bad: 'Turning off SSR for the whole page to silence the error.',
    see: 'nextjs-server-client' },
  { q: 'What is the difference between the Node.js and Edge runtimes?', lv: 'adv',
    a: 'The Node.js runtime has the full Node API and works with all npm packages and databases, and it is the default. The Edge runtime is a lighter, web-standard environment that starts faster and can run close to users, but it lacks many Node APIs and has size limits. Use Node for most routes; use Edge only for small, latency-sensitive logic.',
    pts: ['Many database drivers need Node.', 'Running far from your database can make Edge slower overall.'],
    see: 'nextjs-runtimes' },
];

I['fe-tooling'] = [
  { q: 'What does a bundler do, and why do we still need one?', lv: 'beg', top: true,
    a: 'A bundler starts from your entry file, follows every import, and produces a small number of optimised files for the browser. On the way it compiles TypeScript and JSX, removes unused code, minifies, splits code into chunks and adds content hashes to file names. Browsers support ES modules, but loading hundreds of small unoptimised files is still slow.',
    pts: ['Input: many modules. Output: a few optimised chunks.', 'Also handles CSS, images and environment variables.', 'Hashed file names allow long-term caching.'],
    see: 'fe-tooling-build' },
  { q: 'What is the difference between Vite and webpack?', lv: 'beg', top: true,
    a: 'webpack bundles the whole app even in development, so start-up and rebuilds get slow in big projects. Vite serves your source files to the browser as native ES modules in development and only transforms what the page asks for, so it starts almost instantly. For production Vite does a full optimised bundle. webpack has a huge plugin ecosystem and is still common in older or very custom setups.',
    pts: ['Vite dev: no bundling, fast hot module replacement.', 'Vite pre-bundles dependencies with esbuild and builds with Rollup; newer versions move to Rolldown, a fast Rust bundler.', 'webpack: very configurable, mature, Module Federation started there.'],
    fu: ['Why not ship unbundled ES modules to production too?', 'Many small requests and deep import chains are slow, and you lose tree shaking and minification across files.'],
    see: 'fe-tooling-dev-server' },
  { q: 'What is tree shaking?', lv: 'beg', top: true,
    a: 'Tree shaking removes exported code that nothing imports from the final bundle. It works because ES module <code>import</code> and <code>export</code> are static, so the bundler can see what is used at build time. It is why <code>import { debounce } from \'lodash-es\'</code> can add only one function instead of the whole library.',
    pts: ['Needs ES modules; CommonJS <code>require</code> is hard to shake.', 'Code with side effects at the top level may be kept.', 'Libraries mark safe files with <code>"sideEffects": false</code> in package.json.'],
    see: 'fe-tooling-modules-bundling' },
  { q: 'What is code splitting, and how do you do it?', lv: 'beg',
    a: 'Code splitting breaks the app into several chunks so the browser downloads only the code needed for the current page, and loads the rest later. You split with dynamic <code>import()</code>, usually per route or for heavy features like a chart or editor. The first load gets smaller and faster.',
    pts: ['Route-level splitting gives the biggest win.', 'Frameworks do it for you with lazy routes or <code>React.lazy</code>.', 'Too many tiny chunks can also hurt; aim for sensible boundaries.'],
    code: { l: 'ts', c: `button.addEventListener('click', async () => {
  const { openEditor } = await import('./editor');
  openEditor();
});` },
    see: 'fe-tooling-modules-bundling' },
  { q: 'What are source maps?', lv: 'beg',
    a: 'A source map is a file that maps the minified, bundled code back to your original source files and lines. DevTools and error tools like Sentry use it to show readable stack traces. Without it, a production error points to line 1, column 48213 of <code>main.3f9a.js</code>.',
    pts: ['Generated by the bundler as <code>.map</code> files.', 'In production, upload them to your error tracker and do not serve them publicly if your code is private.'],
    see: 'fe-tooling-build' },
  { q: 'What are the Core Web Vitals?', lv: 'beg', top: true,
    a: 'They are Google\'s three main user-experience metrics. LCP (Largest Contentful Paint) measures loading: the main content should appear within 2.5 seconds. INP (Interaction to Next Paint) measures responsiveness: the page should react to clicks and taps within 200 milliseconds. CLS (Cumulative Layout Shift) measures visual stability: it should stay below 0.1.',
    pts: ['Measured at the 75th percentile of real users.', 'INP replaced FID in 2024.', 'They affect search ranking and, more importantly, users.'],
    bad: 'Only quoting a Lighthouse score. Lighthouse is a lab test; Core Web Vitals are judged on real user data.',
    see: 'fe-tooling-web-vitals' },
  { q: 'Why might tree shaking not remove code you do not use?', lv: 'int',
    a: 'Common reasons: the library is published as CommonJS; you import the whole namespace or a barrel file that runs side effects; the package does not declare <code>sideEffects: false</code>; or the code is used dynamically, like <code>lib[name]</code>. Check with a bundle analyzer, switch to ESM builds, and import only what you need.',
    pts: ['Prefer <code>lodash-es</code> or per-function imports over <code>lodash</code>.', 'Top-level code that touches globals counts as a side effect.', 'Big barrel files (<code>index.ts</code> re-exporting everything) can slow builds and hide side effects.'],
    see: 'fe-tooling-modules-bundling' },
  { q: 'Your bundle is too big. How do you find out why and fix it?', lv: 'int',
    a: 'Run a bundle analyzer, like <code>rollup-plugin-visualizer</code>, <code>webpack-bundle-analyzer</code> or <code>source-map-explorer</code>, to see which packages take the most space. Then replace heavy libraries with lighter ones, import only what you use, lazy load routes and big features, remove duplicate versions of the same package, and drop polyfills you no longer need.',
    pts: ['Look at gzip or brotli size, which is what users download.', 'Moment.js locales and full icon packs are classic offenders.', 'Add a size budget in CI so it does not grow back.'],
    code: { l: 'bash', c: `npx vite build
npx source-map-explorer 'dist/assets/*.js'` },
    see: 'fe-tooling-bundle-analysis' },
  { q: 'How do content hashes in file names help caching?', lv: 'int',
    a: 'The bundler names files after a hash of their content, like <code>app.8c1f2a.js</code>. You can tell the browser to cache these files for a year, because a change creates a new file name. Only <code>index.html</code> is served with no or short caching, so it always points to the latest files.',
    pts: ['Hashed assets: <code>Cache-Control: public, max-age=31536000, immutable</code>.', 'HTML: <code>no-cache</code> so it is revalidated.', 'Split vendor code so app changes do not bust the library cache.'],
    see: 'fe-tooling-build' },
  { q: 'How would you improve a slow LCP?', lv: 'int',
    a: 'First find the LCP element in DevTools, usually a hero image or heading. Then make it arrive sooner: serve the HTML fast (CDN, caching, SSR), make the image small and modern (AVIF or WebP, correct size), give it <code>fetchpriority="high"</code> and do not lazy load it, and remove render-blocking CSS and JavaScript before it.',
    pts: ['Never put <code>loading="lazy"</code> on the LCP image.', 'Preload fonts or images that are discovered late.', 'Slow server response (TTFB) delays everything.'],
    code: { l: 'html', c: `<img src="/hero.avif" width="1200" height="600"
     fetchpriority="high" alt="Product photo">` },
    see: 'fe-tooling-web-vitals' },
  { q: 'What causes layout shift (CLS), and how do you prevent it?', lv: 'int',
    a: 'Layout shift happens when content moves after it is shown, usually because images or ads load without reserved space, fonts swap and change size, or content is inserted above what the user is reading. Prevent it by setting <code>width</code> and <code>height</code> or <code>aspect-ratio</code> on media, reserving space for ads and banners, and using font fallbacks with matching size.',
    pts: ['Shifts within 500 ms of a user action do not count.', 'Animate with <code>transform</code>, not <code>top</code> or <code>height</code>.', 'Skeletons should be the same size as the real content.'],
    see: 'fe-tooling-web-vitals' },
  { q: 'What do transpiling and polyfills do, and how do you choose browser targets?', lv: 'int',
    a: 'Transpiling rewrites new syntax, like optional chaining, into older syntax that old browsers understand. A polyfill adds a missing API at runtime, like <code>structuredClone</code>. You choose targets with a browserslist config, based on your real users, so you do not ship extra code to modern browsers.',
    pts: ['Transpile fixes syntax; polyfills fix missing features.', 'Lower targets mean bigger and slower bundles.', 'Check analytics before dropping a browser.'],
    code: { l: 'text', c: `# .browserslistrc
> 0.5%
last 2 versions
not dead` },
    see: 'fe-tooling-env-targets' },
  { q: 'How do you improve a poor INP score?', lv: 'adv',
    a: 'INP is bad when the main thread is busy when the user interacts, or when the handler itself does too much work. Find the slow interactions with real-user data and the Performance panel, then break long tasks into smaller pieces, do only the visual update first and the rest later, move heavy work to a Web Worker, and reduce re-rendering in your framework.',
    pts: ['A task over 50 ms is a long task.', 'Yield to the browser with <code>scheduler.yield()</code> or <code>setTimeout</code>.', 'Third-party scripts often block the main thread.'],
    code: { l: 'js', c: `async function onFilter(items) {
  showSpinner();                        // quick visual feedback
  await new Promise(r => setTimeout(r)); // let the browser paint
  render(expensiveFilter(items));
}`, noRun: true },
    see: 'fe-tooling-web-vitals' },
  { q: 'What is the difference between lab data and field data for performance?', lv: 'adv',
    a: 'Lab data comes from a controlled test, like Lighthouse on one machine and network, and is good for debugging and catching regressions in CI. Field data comes from real users (RUM, or the Chrome UX Report) on their real devices and networks, and is what Core Web Vitals are judged on. You need both: field data tells you there is a problem, lab data helps you find why.',
    pts: ['Lab tests cannot measure INP well, because there are no real interactions.', 'Collect field data with the <code>web-vitals</code> library.', 'Look at the 75th percentile, not the average.'],
    see: 'fe-tooling-performance' },
];

I.browser = [
  { q: 'What happens when you type a URL and press Enter?', lv: 'beg', top: true,
    a: 'The browser finds the server IP with DNS, opens a connection (TCP or QUIC) with a TLS handshake for HTTPS, and sends an HTTP request. The server returns HTML. The browser parses it into the DOM, downloads CSS, JavaScript and images it finds, builds the CSSOM, runs scripts, then does style, layout and paint to show pixels on the screen.',
    pts: ['Caches can skip steps: DNS cache, HTTP cache, service worker.', 'CSS blocks rendering; normal scripts block parsing.', 'Pick a part to go deep on if the interviewer asks.'],
    see: 'browser-pipeline' },
  { q: 'What is the critical rendering path?', lv: 'beg',
    a: 'It is the set of steps the browser must finish before it can show the first pixels: build the DOM from HTML, build the CSSOM from CSS, combine them into a render tree, calculate layout, and paint. Anything that blocks these steps, like large CSS files or synchronous scripts in the head, delays the first render.',
    pts: ['CSS is render-blocking by default.', 'Scripts without <code>defer</code> or <code>async</code> block HTML parsing.', 'Inline critical CSS and defer the rest to speed up first paint.'],
    see: 'browser-pipeline' },
  { q: 'What is the difference between reflow and repaint?', lv: 'beg', top: true,
    a: 'Reflow (layout) is when the browser recalculates the size and position of elements, for example after changing width, adding content or changing font size. Repaint is when it redraws pixels without changing layout, for example after a color change. Reflow is more expensive because it can affect many elements and is always followed by a repaint.',
    pts: ['Layout properties: width, height, top, margin, font-size.', 'Paint-only: color, background, visibility.', '<code>transform</code> and <code>opacity</code> can skip both and run on the compositor.'],
    see: 'browser-reflow' },
  { q: 'Explain event bubbling and capturing.', lv: 'beg',
    a: 'When you click an element, the event first travels down from the window to the target (capturing phase), then fires on the target, then travels back up to the window (bubbling phase). Listeners run in the bubbling phase by default; pass <code>{ capture: true }</code> to listen during capturing. <code>stopPropagation()</code> stops the event from going further.',
    pts: ['Default is bubbling.', '<code>event.target</code> is where it started; <code>event.currentTarget</code> is where the listener is.', 'Some events like <code>focus</code> do not bubble; use <code>focusin</code>.'],
    see: 'browser-event-loop' },
  { q: 'What is event delegation, and why use it?', lv: 'beg',
    a: 'Event delegation means adding one listener to a parent instead of one per child, and using <code>event.target</code> to see which child was clicked. It works because events bubble. It uses less memory and automatically works for items added later.',
    pts: ['Use <code>closest()</code> to find the right item from the target.', 'Good for long or changing lists.'],
    code: { l: 'js', c: `list.addEventListener('click', (e) => {
  const item = e.target.closest('li[data-id]');
  if (!item) return;
  select(item.dataset.id);
});`, noRun: true },
    see: 'browser-event-loop' },
  { q: 'Compare cookies, localStorage, sessionStorage and IndexedDB.', lv: 'beg', top: true,
    a: 'Cookies are small (about 4 KB), sent to the server with every request, and are the usual place for session ids. localStorage keeps strings with no expiry, about 5 MB per origin. sessionStorage is the same but per tab and cleared when the tab closes. IndexedDB is an async database for large or structured data, good for offline apps.',
    pts: ['localStorage is synchronous and blocks the main thread.', 'Any script on the page can read localStorage, so do not store tokens there if you can avoid it.', 'HttpOnly cookies cannot be read by JavaScript.'],
    bad: 'Saying localStorage is secure for auth tokens. Any XSS can steal them.',
    see: 'fe-tooling-storage' },
  { q: 'What is the same-origin policy?', lv: 'beg', top: true,
    a: 'The browser only lets a page read responses and data from the same origin, meaning the same scheme, host and port. A page from <code>https://a.com</code> cannot read the response of a request to <code>https://b.com</code> unless <code>b.com</code> allows it with CORS headers. It stops a malicious site from reading your bank data with your cookies.',
    pts: ['<code>http://a.com</code> and <code>https://a.com</code> are different origins.', 'It blocks reading, not always sending: forms can still post cross-site, which is why CSRF protection exists.', 'CORS is the server opting in to relax it.'],
    fu: ['Does CORS protect your API from attackers?', 'No. CORS is enforced by browsers only. curl or a server can call your API freely, so you still need authentication.'],
    see: 'browser-security-model' },
  { q: 'What does this code print, and why?', lv: 'int', top: true,
    a: 'It prints <code>1</code>, <code>5</code>, <code>3</code>, <code>4</code>, <code>2</code>. Synchronous code runs first. Then the browser empties the microtask queue (promise callbacks and <code>queueMicrotask</code>) in order. Only after that does it take the next task, the <code>setTimeout</code> callback.',
    pts: ['Microtasks run before the next task and before rendering.', '<code>setTimeout(fn, 0)</code> is a task, not immediate.', 'A loop of microtasks can block rendering.'],
    code: { l: 'js', c: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
console.log('5');` },
    see: 'browser-event-loop' },
  { q: 'What is the difference between <code>async</code> and <code>defer</code> on a script tag?', lv: 'int',
    a: 'Both download the script without blocking HTML parsing. <code>async</code> runs the script as soon as it arrives, in any order, which is good for independent scripts like analytics. <code>defer</code> runs scripts in document order after the HTML is parsed, just before <code>DOMContentLoaded</code>, which is right for app code. Module scripts are deferred by default.',
    pts: ['No attribute: parsing stops until the script downloads and runs.', 'defer keeps order; async does not.'],
    code: { l: 'html', c: `<script src="analytics.js" async></script>
<script src="app.js" defer></script>
<script type="module" src="main.js"></script>` },
    see: 'browser-loading' },
  { q: 'What is layout thrashing, and how do you avoid it?', lv: 'int',
    a: 'Layout thrashing happens when code reads a layout value, like <code>offsetHeight</code>, right after changing styles, over and over in a loop. Each read forces the browser to recalculate layout immediately. Fix it by doing all reads first and then all writes, or by scheduling writes with <code>requestAnimationFrame</code>.',
    pts: ['Reads that force layout: offsetWidth, getBoundingClientRect, scrollTop.', 'Batch reads, then batch writes.', 'The Performance panel shows "Forced reflow" warnings.'],
    code: { l: 'js', c: `// bad: read and write in the same loop
items.forEach(el => { el.style.width = box.offsetWidth + 'px'; });

// good: read once, then write
const w = box.offsetWidth;
items.forEach(el => { el.style.width = w + 'px'; });`, noRun: true },
    see: 'browser-reflow' },
  { q: 'Which CSS properties are cheap to animate, and why?', lv: 'int',
    a: '<code>transform</code> and <code>opacity</code> are cheap because the browser can animate them on the compositor, often on the GPU, without layout or paint. Animating <code>width</code>, <code>height</code>, <code>top</code> or <code>left</code> causes layout on every frame and can drop frames. Use <code>transform: translate()</code> or <code>scale()</code> instead.',
    pts: ['60 fps leaves about 16 ms per frame.', '<code>will-change</code> can promote an element to its own layer; use it sparingly.', 'Too many layers use a lot of memory.'],
    see: 'browser-compositing' },
  { q: 'What is Content Security Policy (CSP), and what does it protect against?', lv: 'int',
    a: 'CSP is an HTTP header that tells the browser which sources of scripts, styles, images and other content are allowed. Its main job is to limit damage from XSS: even if an attacker injects a script tag, the browser will not run it unless it matches the policy. A strict CSP uses nonces or hashes instead of allowing inline scripts.',
    pts: ['Avoid <code>\'unsafe-inline\'</code> and <code>\'unsafe-eval\'</code> for scripts.', 'Start with <code>Content-Security-Policy-Report-Only</code> to find what would break.', '<code>frame-ancestors</code> stops clickjacking.'],
    code: { l: 'text', c: `Content-Security-Policy: default-src 'self';
  script-src 'self' 'nonce-r4nd0m';
  object-src 'none'; frame-ancestors 'none'` },
    bad: 'Saying CSP replaces escaping output. It is a second layer of defence, not the first.',
    see: 'browser-security-model' },
  { q: 'What do the <code>HttpOnly</code>, <code>Secure</code> and <code>SameSite</code> cookie flags do?', lv: 'int',
    a: '<code>HttpOnly</code> hides the cookie from JavaScript, so XSS cannot read it. <code>Secure</code> sends it only over HTTPS. <code>SameSite</code> controls whether the cookie is sent on cross-site requests: <code>Lax</code> (the default in modern browsers) sends it on top-level navigations but not on cross-site posts or fetches, which blocks most CSRF; <code>Strict</code> never sends it cross-site; <code>None</code> always does and requires <code>Secure</code>.',
    pts: ['Session cookies: HttpOnly; Secure; SameSite=Lax.', 'SameSite=None is needed for third-party embeds.'],
    see: 'browser-security-model' },
  { q: 'What is a long task, and how do you keep the main thread responsive?', lv: 'adv',
    a: 'A long task is any task that blocks the main thread for more than 50 ms. While it runs, the browser cannot respond to input or paint. Break heavy work into chunks and yield between them, move CPU-heavy work like parsing or image processing into a Web Worker, and avoid loading big scripts you do not need yet.',
    pts: ['Yield with <code>scheduler.yield()</code> where supported, or <code>setTimeout</code>.', 'Workers have no DOM access; talk to them with <code>postMessage</code>.', 'Long tasks are the main cause of poor INP.'],
    code: { l: 'js', c: `async function processAll(items) {
  for (let i = 0; i < items.length; i++) {
    process(items[i]);
    if (i % 200 === 0) await new Promise(r => setTimeout(r)); // yield
  }
}`, noRun: true },
    see: 'browser-workers' },
  { q: 'How would you find a memory leak in a single-page app?', lv: 'adv',
    a: 'Repeat an action, like opening and closing a page many times, and watch memory in the DevTools Performance monitor or Memory panel. Take heap snapshots before and after and compare them, looking for objects that keep growing, especially "Detached" DOM nodes. Usual causes are listeners, timers and subscriptions that are never removed, and caches or global arrays that only grow.',
    pts: ['Force garbage collection before each snapshot.', 'Retainers show what is keeping an object alive.', 'Fix by cleaning up in unmount or destroy hooks; use <code>AbortController</code> to remove listeners.'],
    see: 'browser-memory-leaks' },
];

I.pwa = [
  { q: 'What is a Progressive Web App?', lv: 'beg', top: true,
    a: 'A PWA is a web app that can be installed and behave more like a native app: it opens in its own window, starts fast, works offline or on bad networks, and can send push notifications. It needs HTTPS, a web app manifest and, for offline support, a service worker.',
    pts: ['One codebase for web, desktop and mobile.', 'No app store needed, though stores can list PWAs.', 'iOS supports less than Android and desktop Chrome.'],
    see: 'pwa-what' },
  { q: 'What is a service worker?', lv: 'beg', top: true,
    a: 'A service worker is a JavaScript file that runs in the background, separate from the page, and sits between the app and the network. It can intercept requests and answer them from a cache, which makes offline support possible. It also receives push messages. It has no DOM access and only works on HTTPS (or localhost).',
    pts: ['Event driven: install, activate, fetch, push.', 'The browser stops it when idle and starts it when needed, so do not keep state in variables.', 'Controls pages inside its scope.'],
    code: { l: 'js', c: `if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}`, noRun: true },
    see: 'pwa-sw' },
  { q: 'What is the web app manifest?', lv: 'beg',
    a: 'It is a JSON file linked from the HTML that tells the browser how the installed app should look: its name, icons, start URL, theme colour and display mode, such as <code>standalone</code> to hide the browser bar. Browsers use it to decide if the app is installable and to create the home screen icon.',
    pts: ['Link it with <code>&lt;link rel="manifest" href="/manifest.webmanifest"&gt;</code>.', 'Provide at least 192px and 512px icons, plus a maskable icon.'],
    code: { l: 'json', c: `{
  "name": "Trip Planner",
  "short_name": "Trips",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#1f1b18",
  "icons": [{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }]
}` },
    see: 'pwa-manifest' },
  { q: 'Why do service workers require HTTPS?', lv: 'beg',
    a: 'A service worker can intercept and change every request a site makes. If it could be installed over plain HTTP, an attacker on the network could inject a malicious worker that stays in the browser long after. HTTPS makes sure the worker really comes from your site. <code>localhost</code> is allowed for development.',
    pts: ['Same reason many powerful web APIs need a secure context.'],
    see: 'pwa-sw' },
  { q: 'Explain the service worker lifecycle.', lv: 'int', top: true,
    a: 'After you register it, the worker is downloaded and gets an <code>install</code> event, where you usually pre-cache core files. Then it waits until no open tab is using the old worker. When it takes over it gets <code>activate</code>, where you delete old caches. After that it handles <code>fetch</code> events for pages in its scope.',
    pts: ['A new worker waits while old tabs are open.', '<code>skipWaiting()</code> activates it at once; <code>clients.claim()</code> takes control of open pages.', 'The browser checks for an updated sw.js on navigation, about every 24 hours at most.'],
    code: { l: 'js', c: `self.addEventListener('install', (e) => {
  e.waitUntil(caches.open('v2').then(c => c.addAll(['/', '/app.js'])));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== 'v2').map(k => caches.delete(k)))));
});`, noRun: true },
    fu: ['Why does my new version not show up after deploy?', 'The new worker is waiting for old tabs to close. Show a "new version available" prompt that calls skipWaiting and reloads.'],
    see: 'pwa-sw-lifecycle' },
  { q: 'What caching strategies can a service worker use, and when do you pick each?', lv: 'int', top: true,
    a: 'Cache first returns the cached copy and only goes to the network if it is missing, which is best for hashed static files and fonts. Network first tries the network and falls back to cache, which is good for HTML and API data that should be fresh. Stale-while-revalidate returns the cache at once and updates it in the background, good for things like avatars. Network only and cache only exist for special cases.',
    pts: ['Pick per type of request, not one strategy for everything.', 'Add timeouts to network first so slow networks fall back fast.', 'Workbox gives these strategies ready-made.'],
    code: { l: 'js', c: `self.addEventListener('fetch', (e) => {
  if (e.request.destination === 'image') {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
  }
});`, noRun: true },
    see: 'pwa-strategies' },
  { q: 'How do you tell users a new version is available?', lv: 'int',
    a: 'Listen for a new service worker reaching the <code>installed</code> state while one is already controlling the page. Show a small "Update available" banner. When the user clicks it, send a message to the waiting worker to call <code>skipWaiting()</code>, and reload the page on the <code>controllerchange</code> event.',
    pts: ['Do not force reload in the middle of a user task.', 'Frameworks like the Angular service worker and Workbox have helpers for this.'],
    see: 'pwa-sw-lifecycle' },
  { q: 'How do you let users create or edit data while offline?', lv: 'int',
    a: 'Save changes locally first, usually in IndexedDB, and show them in the UI right away. Keep a queue of pending changes and send them when the connection is back, using Background Sync where supported or the <code>online</code> event as a fallback. Give each change an id so the server can ignore duplicates, and decide how to handle conflicts.',
    pts: ['Local first, sync later.', 'Idempotent requests make retries safe.', 'Show sync status so users trust the app.'],
    bad: 'Saying the service worker cache alone makes the app work offline. The cache stores responses; writes need a local store and a sync queue.',
    see: 'pwa-offline-data' },
  { q: 'How do web push notifications work?', lv: 'int',
    a: 'The page asks the user for permission and subscribes with the Push API, using your server\'s public VAPID key. The browser returns a subscription with an endpoint URL at the browser\'s push service. Your server sends an encrypted message to that endpoint, and the push service wakes your service worker, which shows the notification.',
    pts: ['Ask for permission after a user action, with a clear reason.', 'On iPhone, web push works only for PWAs added to the home screen (iOS 16.4+).', 'Remove subscriptions the push service reports as gone (HTTP 404 or 410).'],
    see: 'pwa-push' },
  { q: 'What is the scope of a service worker?', lv: 'int',
    a: 'The scope is the URL path the worker controls. By default it is the folder where the sw.js file lives, so <code>/app/sw.js</code> controls only pages under <code>/app/</code>. That is why most apps serve sw.js from the root.',
    pts: ['A wider scope needs the <code>Service-Worker-Allowed</code> header.', 'One active worker per scope.'],
    see: 'pwa-sw' },
  { q: 'What should you not cache in a service worker?', lv: 'adv',
    a: 'Do not cache private or user-specific API responses in a shared way, authentication endpoints, or POST requests. Be careful with cache-first for HTML, because users can get stuck on an old version that points to deleted files. Also limit cache size, since storage is limited and the browser can evict it.',
    pts: ['Clear user data caches on logout.', 'Version cache names and delete old ones on activate.', 'Use expiry rules for runtime caches.'],
    see: 'pwa-strategies' },
  { q: 'Users say the app shows an old version even after you deploy. How do you debug it?', lv: 'adv',
    a: 'Check in DevTools under Application, Service Workers, whether a new worker is "waiting". Make sure sw.js itself is not cached by the server or CDN, since the browser needs to see the change. Check that the HTML is not served cache first. Then add an update flow, and as a last resort ship a worker that clears caches and unregisters itself.',
    pts: ['Serve sw.js with <code>Cache-Control: no-cache</code>.', '"Update on reload" in DevTools helps during development.', 'A kill-switch worker is the emergency fix.'],
    see: 'pwa-sw-lifecycle' },
  { q: 'What can a PWA not do compared with a native app?', lv: 'adv',
    a: 'PWAs still have gaps, mostly on iOS: fewer hardware APIs (for example Bluetooth and NFC are not available in Safari), limited background work, storage that can be cleared, and less visibility because there is no default store listing. If the app needs deep device access or heavy background processing, a native or cross-platform app is a better fit.',
    pts: ['Android and desktop Chrome support much more than iOS Safari.', 'You can wrap a PWA for stores with tools like Capacitor or a Trusted Web Activity.'],
    see: 'pwa-install-ux' },
];

I.realtime = [
  { q: 'Compare polling, long polling, Server-Sent Events and WebSockets.', lv: 'beg', top: true,
    a: 'Polling asks the server every few seconds, which is simple but wasteful and slow to notice changes. Long polling keeps a request open until there is news, then the client asks again. Server-Sent Events keep one HTTP response open and the server pushes text events one way. WebSockets give a full two-way connection with low overhead. Pick the simplest one that fits the need.',
    pts: ['Polling: fine for rare updates, like a job status every 30 seconds.', 'SSE: server to client only, auto-reconnect built in, plain HTTP.', 'WebSockets: chat, games, collaboration, anything two-way and frequent.'],
    bad: 'Choosing WebSockets for everything. They are harder to scale and proxy than SSE or polling.',
    see: 'realtime-choose' },
  { q: 'When would you choose Server-Sent Events over WebSockets?', lv: 'beg',
    a: 'Choose SSE when only the server needs to push data, like notifications, live scores or streaming AI responses. It works over normal HTTP, so proxies, auth cookies and HTTP/2 work as usual, and the browser reconnects automatically and can resume using <code>Last-Event-ID</code>. Client to server messages can still go through normal HTTP requests.',
    pts: ['SSE is text only; WebSockets can send binary.', 'Over HTTP/1.1, browsers limit about 6 connections per domain; HTTP/2 removes this issue.'],
    code: { l: 'js', c: `const events = new EventSource('/api/notifications');
events.onmessage = (e) => showToast(JSON.parse(e.data));`, noRun: true },
    see: 'realtime-choose' },
  { q: 'How does a WebSocket connection start?', lv: 'beg',
    a: 'It starts as a normal HTTP request with an <code>Upgrade: websocket</code> header. If the server agrees, it replies with status <code>101 Switching Protocols</code>, and the same TCP connection is then used for two-way messages in WebSocket frames. Use <code>wss://</code>, which runs over TLS, in production.',
    pts: ['After the upgrade there are no HTTP headers per message, so overhead is small.', 'Load balancers and proxies must support the upgrade and long-lived connections.'],
    see: 'realtime-websocket' },
  { q: 'How do you authenticate a WebSocket connection?', lv: 'int',
    a: 'Authenticate during the handshake: send a session cookie if same-site, or a short-lived token, and check it before accepting the upgrade. Browsers cannot set custom headers on WebSocket requests, so tokens are often sent as the first message or a short-lived ticket in the URL. Also check the <code>Origin</code> header, and re-check permissions for each channel the user joins.',
    pts: ['Avoid long-lived tokens in URLs, since URLs end up in logs.', 'Close the connection when the session expires.', 'Authorise each subscribe, not only the connect.'],
    see: 'realtime-protocols' },
  { q: 'How should a client reconnect after a WebSocket drops?', lv: 'int', top: true,
    a: 'Reconnect automatically with exponential backoff and random jitter: wait a little, then longer each time, up to a maximum, and add randomness so thousands of clients do not reconnect at the same second after a server restart. Reset the backoff after a successful connection, and resync any missed data after reconnecting.',
    pts: ['Without jitter you get a "thundering herd" that can take the server down again.', 'Pause retries while the browser is offline; retry on the <code>online</code> event.', 'Show connection status to the user.'],
    code: { l: 'js', c: `function backoff(attempt, base = 500, max = 30000) {
  const exp = Math.min(max, base * 2 ** attempt);
  return Math.round(Math.random() * exp); // "full jitter"
}
for (let a = 0; a < 5; a++) {
  console.log('attempt', a, 'wait up to', Math.min(30000, 500 * 2 ** a), 'ms, chose', backoff(a));
}` },
    see: 'realtime-backoff' },
  { q: 'How do you make sure a client does not miss messages while it was disconnected?', lv: 'int', top: true,
    a: 'Give every message a sequence number or id per channel, and store recent messages on the server. When the client reconnects, it sends the last id it saw, and the server replays everything after it. If the gap is too old, the client reloads the full state over HTTP and then continues with live updates.',
    pts: ['SSE has this built in with <code>Last-Event-ID</code>.', 'Sequence numbers also reveal gaps and duplicates.', 'Live updates without replay are only "best effort".'],
    see: 'realtime-reconnect' },
  { q: 'Why do you need heartbeats on a WebSocket?', lv: 'int',
    a: 'A connection can die silently, for example when a phone changes network, and neither side notices for a long time. Heartbeats are small ping and pong messages sent every so often; if one side does not hear back in time, it closes the connection and the client reconnects. They also keep proxies and load balancers from closing idle connections.',
    pts: ['Typical interval: 20 to 30 seconds.', 'The server should drop clients that stop answering, to free memory.'],
    see: 'realtime-protocols' },
  { q: 'How do you scale WebSockets across many servers?', lv: 'int', top: true,
    a: 'Each client is connected to one server, but a message may need to reach users on other servers. So servers share messages through a pub/sub backplane like Redis, NATS or Kafka: a server publishes an event to a channel, and every server with subscribers to that channel forwards it to its clients. Keep the WebSocket servers stateless apart from their connections.',
    pts: ['Load balancer must support long-lived connections; sticky sessions help some libraries.', 'Watch per-server connection count, memory and file descriptor limits.', 'Managed services (for example Ably, Pusher, AWS API Gateway WebSockets) take this off your hands.'],
    fu: ['What happens when you deploy a new server version?', 'Its connections drop. Drain gradually, tell clients to reconnect with jitter, and make sure reconnect plus replay works.'],
    see: 'realtime-scaling' },
  { q: 'How do you keep messages in the right order?', lv: 'int',
    a: 'A single WebSocket connection keeps order, but order breaks across reconnects, multiple servers or parallel processing. Assign a sequence number per conversation or document at one place, like the database or a partitioned log, and let clients sort and detect gaps by it. Global order across everything is expensive and rarely needed.',
    pts: ['Order per channel or per key, not globally.', 'Client timestamps are unreliable for ordering.', 'Kafka keeps order within a partition.'],
    see: 'realtime-backpressure' },
  { q: 'How would you build a "who is online" presence feature?', lv: 'adv',
    a: 'When a user connects, store them as online with a short expiry, for example in Redis, and refresh it with each heartbeat. When they disconnect or the expiry passes, mark them offline and publish the change to people who care, like members of the same room. Count connections per user, since one user may have several tabs or devices.',
    pts: ['Expiry handles crashes where no disconnect event arrives.', 'Debounce offline events so a quick reconnect does not flicker.', 'Only send presence for users the client is looking at.'],
    see: 'realtime-presence' },
  { q: 'What do you do about slow clients that cannot keep up with messages?', lv: 'adv',
    a: 'This is backpressure. If the server keeps buffering messages for a slow client, its memory grows until it crashes. Set a limit per connection: drop or merge old updates (for example send only the latest price), and if the buffer is still full, disconnect the client and let it resync. Check the socket buffer size before sending.',
    pts: ['Coalesce: replace queued updates for the same key with the newest one.', 'Never let one slow client slow down everyone.'],
    see: 'realtime-backpressure' },
  { q: 'What delivery guarantee does your real-time system give, and how do you handle duplicates?', lv: 'adv',
    a: 'Exactly-once delivery is not possible over an unreliable network; real systems give at-most-once (may lose) or at-least-once (may duplicate). Most choose at-least-once with retries and acknowledgements, and make processing idempotent: every message has a unique id, and the receiver ignores ids it has already handled.',
    pts: ['Client message ids make sends safe to retry.', '"Effectively once" = at-least-once delivery + idempotent handling.'],
    bad: 'Claiming the system has exactly-once delivery because it uses WebSockets or TCP.',
    see: 'realtime-backpressure' },
];

I.ngrx = [
  { q: 'What is NgRx, and what are its main building blocks?', lv: 'beg', top: true,
    a: 'NgRx is a state management library for Angular based on the Redux pattern. Components dispatch <b>actions</b> that describe events. <b>Reducers</b> are pure functions that take the current state and an action and return new state. <b>Selectors</b> read and derive data from the store. <b>Effects</b> handle side effects like HTTP calls and dispatch new actions with the results.',
    pts: ['One-way data flow: action, reducer, new state, selectors, view.', 'State is immutable and lives in one store.', 'Redux DevTools show every action and let you time-travel.'],
    see: 'ngrx-classic' },
  { q: 'When should you not use NgRx?', lv: 'beg', top: true,
    a: 'Do not use it for small or medium apps, or for state that only one component or feature needs. Signals in a service, or server-state tools, cover most needs with far less code. NgRx pays off when many features share complex state, many events change it, and you want strict patterns and strong debugging tools across a large team.',
    pts: ['Extra boilerplate: actions, reducers, effects, selectors for each feature.', 'Form state and UI toggles rarely belong in a global store.', 'SignalStore is a lighter middle ground.'],
    bad: 'Saying "every Angular app should use NgRx". Interviewers want to hear the trade-off.',
    see: 'ngrx-when' },
  { q: 'What is an action, and what makes a good one?', lv: 'beg',
    a: 'An action is a plain object with a <code>type</code> and optional data that describes something that happened. Good actions describe events with their source, like <code>[Cart Page] Checkout Clicked</code>, not commands like <code>setLoading</code>. That keeps the log readable and lets several reducers and effects react to one event.',
    pts: ['Use <code>createActionGroup</code> to define related actions together.', 'Do not reuse one generic action from many places; you lose the context of where it came from.'],
    code: { l: 'ts', c: `export const ProductsPageActions = createActionGroup({
  source: 'Products Page',
  events: {
    'Opened': emptyProps(),
    'Search Changed': props<{ query: string }>(),
  },
});` },
    see: 'ngrx-classic' },
  { q: 'Why must reducers be pure and never mutate state?', lv: 'beg',
    a: 'A pure reducer only uses its inputs and returns a new state object without changing the old one. NgRx and OnPush components detect changes by comparing references, so if you mutate in place, nothing updates. Purity also makes reducers easy to test and makes time-travel debugging work.',
    pts: ['No HTTP calls, random values or dates inside a reducer.', 'Use spread syntax to copy what changes.', 'Runtime checks in development catch mutations.'],
    code: { l: 'ts', c: `on(CartActions.itemAdded, (state, { item }) => ({
  ...state,
  items: [...state.items, item],
}))` },
    see: 'ngrx-reducer-purity' },
  { q: 'What are selectors, and why are they memoized?', lv: 'int', top: true,
    a: 'Selectors are functions that read a slice of state and compute derived data, like a filtered list or a total. <code>createSelector</code> memoizes: if the input slices have not changed, it returns the previous result without recalculating. That saves work and keeps the same reference, so OnPush components do not re-render for nothing.',
    pts: ['Compose small selectors into bigger ones.', 'Keep derived data out of the store; compute it in selectors.', '<code>store.selectSignal()</code> returns a signal.'],
    code: { l: 'ts', c: `export const selectItems = createSelector(selectCart, s => s.items);
export const selectTotal = createSelector(selectItems,
  items => items.reduce((sum, i) => sum + i.price * i.qty, 0));` },
    see: 'ngrx-selectors-deep' },
  { q: 'What are effects, and how do you write one?', lv: 'int', top: true,
    a: 'Effects listen for actions, run side effects like HTTP calls, and dispatch new actions with the result. This keeps components and reducers free of async logic. You pick a flattening operator on purpose, and catch errors inside the inner Observable so the effect keeps working after a failure.',
    pts: ['Success and failure actions for each call.', 'switchMap for loads, concatMap or mergeMap for saves.', 'An uncaught error kills the effect stream.'],
    code: { l: 'ts', c: `loadProducts$ = createEffect(() => {
  const actions$ = inject(Actions);
  const api = inject(ProductsApi);
  return actions$.pipe(
    ofType(ProductsPageActions.opened),
    switchMap(() => api.getAll().pipe(
      map(products => ProductsApiActions.loadSuccess({ products })),
      catchError(error => of(ProductsApiActions.loadFailure({ error: error.message }))),
    )),
  );
});` },
    see: 'ngrx-effects' },
  { q: 'What is NgRx SignalStore, and how does it compare with the classic Store?', lv: 'int', top: true,
    a: 'SignalStore is a lighter, signal-based store. You build it from features like <code>withState</code>, <code>withComputed</code> and <code>withMethods</code>, and components read state as signals and call methods directly, with no actions or reducers. It fits feature or component state very well. The classic Store is better when you want a global event log, many listeners per event and Redux DevTools style debugging.',
    pts: ['Less boilerplate, works naturally with signals and zoneless.', '<code>patchState</code> updates state immutably.', '<code>rxMethod</code> brings in RxJS for debounce or cancellation.'],
    code: { l: 'ts', c: `export const TodoStore = signalStore(
  withState({ todos: [] as Todo[], filter: 'all' }),
  withComputed(({ todos }) => ({
    open: computed(() => todos().filter(t => !t.done)),
  })),
  withMethods(store => ({
    add(title: string) {
      patchState(store, s => ({ todos: [...s.todos, { title, done: false }] }));
    },
  })),
);` },
    see: 'ngrx-signal-store' },
  { q: 'What is the entity adapter used for?', lv: 'int',
    a: 'It stores collections in a normalized shape: an <code>ids</code> array and an <code>entities</code> map by id. It gives ready-made functions to add, update, upsert and remove items, and selectors like <code>selectAll</code>. Lookups by id are fast and you write less reducer code.',
    pts: ['Normalized data avoids duplicate copies of the same item.', 'Available for classic Store (<code>createEntityAdapter</code>) and SignalStore (<code>withEntities</code>).'],
    see: 'ngrx-selectors-deep' },
  { q: 'Where should loading and error state live in NgRx?', lv: 'int',
    a: 'Keep it in the feature state next to the data, often as a status field like <code>\'idle\' | \'loading\' | \'loaded\' | \'error\'</code>. Reducers set it from the request, success and failure actions. A single status field avoids impossible combinations, like loading and error both true.',
    pts: ['Model state so invalid states cannot happen.', 'Expose it with a selector, for example <code>selectIsLoading</code>.'],
    see: 'ngrx-effects' },
  { q: 'Should every piece of state go into the store?', lv: 'int',
    a: 'No. Put state in the store when it is shared across features, must survive navigation, or many events change it. Keep local UI state, like whether a dropdown is open, and form drafts in the component or a component store. Server cache data may be better handled by a query library or SignalStore.',
    pts: ['Ask: who reads it, who writes it, how long must it live?', 'Too much in the store means many actions for trivial things.'],
    see: 'ngrx-devtools' },
  { q: 'How do you test reducers, selectors and effects?', lv: 'adv',
    a: 'Reducers and selectors are pure functions, so test them by passing state and checking the output; selectors also have a <code>projector</code> to test the logic alone. For effects, provide a fake actions stream with <code>provideMockActions</code> and a mock API, and check which action comes out. For components, use <code>provideMockStore</code> and override selectors.',
    pts: ['Most logic tests need no TestBed.', 'Test effect error paths, not only success.', 'Marble tests help for time-based effects.'],
    see: 'ngrx-testing-ngrx' },
  { q: 'When would you use <code>rxMethod</code> in a SignalStore?', lv: 'adv',
    a: '<code>rxMethod</code> creates a store method backed by an RxJS pipeline. Use it when a method needs stream behaviour, like debouncing a search, cancelling old requests with <code>switchMap</code>, or polling. It accepts a plain value, a signal or an Observable, and unsubscribes when the store is destroyed.',
    pts: ['Use plain async methods for simple one-off calls.', 'Use <code>tapResponse</code> to handle success and error without killing the stream.'],
    code: { l: 'ts', c: `search: rxMethod<string>(pipe(
  debounceTime(300),
  distinctUntilChanged(),
  tap(() => patchState(store, { loading: true })),
  switchMap(q => api.search(q).pipe(
    tapResponse({
      next: results => patchState(store, { results, loading: false }),
      error: () => patchState(store, { loading: false }),
    }),
  )),
))` },
    see: 'ngrx-signal-store-deep' },
  { q: 'An NgRx app feels slow. What would you look at?', lv: 'adv',
    a: 'Check that selectors are memoized and return stable references, and that components use OnPush or signals. Look for selectors that create new arrays on every call, huge state objects copied on every action, effects that fire too often, and the DevTools extension itself in production. Normalize big collections with entities.',
    pts: ['Disable or limit store DevTools in production builds.', 'Do not select the whole state in a component.', 'Use the Angular DevTools profiler to confirm.'],
    see: 'ngrx-selectors-deep' },
];

I['design-systems'] = [
  { q: 'What is a design system?', lv: 'beg', top: true,
    a: 'A design system is a shared set of design decisions and reusable parts that teams use to build consistent products: design tokens (colours, spacing, type), a component library, usage guidelines, and documentation. It is more than a component library; it is the rules and the process for keeping products consistent.',
    pts: ['Faster development and a consistent UI.', 'Accessibility is fixed once, in the components.', 'Needs owners, versioning and a contribution process.'],
    see: 'design-systems-what' },
  { q: 'What are design tokens?', lv: 'beg', top: true,
    a: 'Design tokens are named values for design decisions, like <code>color-text-primary</code> or <code>space-4</code>, stored in one place and turned into CSS variables, iOS and Android values and design tool styles. They keep design and code in sync and make theming, like dark mode, a matter of swapping values.',
    pts: ['Name by purpose, not by value: <code>color-danger</code>, not <code>red-500</code>, in components.', 'One source, many platforms (for example with Style Dictionary).'],
    code: { l: 'css', c: `:root {
  --color-bg: #ffffff;
  --color-text: #1a1a1a;
  --space-4: 16px;
}
[data-theme="dark"] {
  --color-bg: #121212;
  --color-text: #f2f2f2;
}` },
    see: 'design-systems-tokens' },
  { q: 'What is Storybook, and why do teams use it?', lv: 'beg',
    a: 'Storybook is a tool for building and viewing UI components in isolation, outside the app. Each "story" shows a component in one state, like a disabled button or an error input. Teams use it as living documentation, to develop components without running the whole app, and as a base for visual and accessibility tests.',
    pts: ['Stories double as test cases.', 'Controls let designers and PMs try props.', 'Addons check accessibility and run interaction tests.'],
    code: { l: 'ts', c: `export default { component: Button };
export const Primary = { args: { variant: 'primary', children: 'Save' } };
export const Disabled = { args: { disabled: true, children: 'Save' } };` },
    see: 'design-systems-storybook' },
  { q: 'Explain token tiers: primitive, semantic and component tokens.', lv: 'int',
    a: 'Primitive tokens are the raw palette, like <code>blue-600</code>. Semantic tokens give a meaning, like <code>color-action-primary</code>, and point to a primitive. Component tokens are specific to one component, like <code>button-bg</code>, and point to a semantic token. Components use semantic or component tokens, so a theme or rebrand only changes the mapping.',
    pts: ['Primitives should not be used directly in components.', 'Dark mode remaps semantic tokens to different primitives.', 'Too many component tokens become hard to maintain.'],
    see: 'design-systems-token-tiers' },
  { q: 'How do you design a good component API?', lv: 'int', top: true,
    a: 'Keep it small, predictable and hard to misuse. Use names that match the platform (<code>disabled</code>, <code>onChange</code>), use a <code>variant</code> prop with a fixed set of values instead of many booleans, allow composition through children or slots for flexible content, pass through native attributes, and make the accessible way the default.',
    pts: ['Avoid boolean explosion: <code>primary</code>, <code>danger</code>, <code>small</code> all as booleans can conflict.', 'Support refs and native props like <code>aria-*</code>.', 'Every new prop is a promise you must keep.'],
    code: { l: 'ts', c: `// hard to use correctly
<Button primary danger small />

// clear and limited
<Button variant="danger" size="sm">Delete</Button>` },
    bad: 'Adding a prop for every request. That turns components into huge configuration objects.',
    see: 'design-systems-api-design' },
  { q: 'How do you make design system components accessible?', lv: 'int',
    a: 'Build on native elements where possible, so a button is a real <code>&lt;button&gt;</code>. Handle keyboard support and focus management for complex widgets like menus, dialogs and comboboxes, following the WAI-ARIA patterns. Check colour contrast in the tokens, test with automated tools like axe in Storybook, and test with a real screen reader.',
    pts: ['Fixing accessibility in the library fixes it in every product.', 'Visible focus styles must never be removed.', 'Automated tools find only part of the problems.'],
    see: 'design-systems-docs-a11y' },
  { q: 'How do you version and release a design system without breaking teams?', lv: 'int', top: true,
    a: 'Use semantic versioning: patch for fixes, minor for new features, major for breaking changes. Deprecate before you remove: keep the old prop working with a warning for at least one major cycle, write a migration guide, and provide codemods where possible. A changelog and release notes make upgrades predictable.',
    pts: ['Visual changes can be breaking for teams with screenshot tests.', 'Tools like Changesets automate versions and changelogs.', 'Track which teams use which version.'],
    see: 'design-systems-versioning' },
  { q: 'What is visual regression testing?', lv: 'int',
    a: 'Visual regression tests take screenshots of components, usually from Storybook stories, and compare them pixel by pixel with approved baseline images. Any difference is shown for a human to accept or reject. It catches unintended style changes that unit tests miss, like a broken margin after a token update.',
    pts: ['Tools: Chromatic, Playwright screenshots, Percy.', 'Run in a fixed browser and font setup to avoid flaky diffs.', 'Disable animations and use fixed data.'],
    see: 'design-systems-visual-tests' },
  { q: 'How do you support theming and dark mode in a component library?', lv: 'int',
    a: 'Components only use semantic tokens exposed as CSS custom properties. Each theme sets different values for those properties, under a <code>data-theme</code> attribute or the <code>prefers-color-scheme</code> media query. Switching theme changes the variables, not the components, so there is no re-render or rebuild.',
    pts: ['Never hard-code colours inside components.', 'Check contrast for every theme.', 'Respect the user\'s system setting by default.'],
    see: 'design-systems-tokens' },
  { q: 'What is a headless component library, and when would you use one?', lv: 'adv',
    a: 'A headless library, like Radix, React Aria or Angular CDK, gives behaviour and accessibility, such as keyboard handling, focus and ARIA, but no styles. You add your own design on top. It is a good base for a design system because the hardest and most error-prone part, accessible behaviour, is already done and tested.',
    pts: ['Full control over looks; less work on behaviour.', 'Fully styled libraries are faster to start but hard to make look like your brand.'],
    see: 'design-systems-components' },
  { q: 'How would you get many product teams to adopt a design system?', lv: 'adv',
    a: 'Treat it like a product with users. Start with the components teams need most, make it easier than building their own, and write great docs. Have a clear contribution model, so teams can add what is missing, and track adoption. Migrate gradually with codemods, and support teams instead of forcing a big-bang rewrite.',
    pts: ['Find early adopter teams and solve their real problems.', 'Measure usage, for example by scanning code for imports.', 'Office hours and a public roadmap build trust.'],
    bad: 'Saying "we mandate it from the top". Without good components and support, teams work around it.',
    see: 'design-systems-versioning' },
  { q: 'How do you decide whether something belongs in the design system or in a product?', lv: 'adv',
    a: 'Put something in the system when several products need it and its behaviour is stable. One-off or experimental components should start in the product. When a second or third team needs the same pattern, promote it into the system with a general API. This keeps the system small and high quality.',
    pts: ['Rule of three: generalise after the third real use.', 'Everything in the system has a maintenance cost.'],
    see: 'design-systems-what' },
];

I.microfrontends = [
  { q: 'What are micro-frontends?', lv: 'beg', top: true,
    a: 'Micro-frontends split one web app into smaller frontend apps, each owned, built and deployed by a different team, and combined into one experience for the user. It is the microservices idea applied to the frontend. The main goal is team independence, not technical elegance.',
    pts: ['Each team owns a business area end to end, like checkout or search.', 'Independent deploys are the key benefit.', 'Teams can, in theory, use different frameworks, but usually should not.'],
    see: 'microfrontends-what' },
  { q: 'When should you not use micro-frontends?', lv: 'beg', top: true,
    a: 'Do not use them for a small team or a single product that one team can deploy easily. They add real cost: more complex builds and deployments, duplicated dependencies, harder testing, inconsistent UI, and performance risks. A well-structured monolith, or a monorepo with clear module boundaries, is usually better until team coordination becomes the bottleneck.',
    pts: ['Solves an organisation problem; do not use it for a technical one.', 'Rough signal: several teams blocking each other on one frontend release.'],
    bad: 'Choosing micro-frontends because "it is modern" or to try a new framework.',
    see: 'microfrontends-tradeoffs' },
  { q: 'What are the ways to combine micro-frontends?', lv: 'beg',
    a: 'Build-time: publish each part as an npm package; simple, but you lose independent deploys. Server-side: compose HTML fragments on the server or edge. Run-time in the browser: a shell app loads the others with Module Federation, import maps or web components. Simplest of all: separate apps linked by URL, one per route.',
    pts: ['Link-based split by route is often enough.', 'Run-time loading allows independent deploys.', 'iframes give strong isolation but poor UX.'],
    see: 'microfrontends-how' },
  { q: 'How does Module Federation work?', lv: 'int', top: true,
    a: 'Module Federation lets one built app load code from another built app at run time. A <b>remote</b> exposes modules and publishes a small entry file. The <b>host</b> knows where that entry is and imports the exposed modules as if they were local. Shared libraries, like React or Angular, are negotiated so only one copy loads.',
    pts: ['Remote entry URLs can be set at run time from a manifest.', 'Works with webpack, Rspack, and Vite through plugins; Native Federation is a bundler-agnostic version.', 'Type sharing needs extra tooling.'],
    code: { l: 'js', c: `new ModuleFederationPlugin({
  name: 'checkout',
  filename: 'remoteEntry.js',
  exposes: { './CheckoutPage': './src/CheckoutPage' },
  shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
});`, noRun: true },
    see: 'microfrontends-module-federation' },
  { q: 'How do you handle shared dependencies like React or Angular?', lv: 'int',
    a: 'Mark framework libraries as shared singletons so the host and remotes use one copy, which saves download size and avoids bugs, since frameworks break with two copies. Agree on a version range across teams, and upgrade the framework together. Keep the list of shared packages short to keep teams independent.',
    pts: ['Two React copies break hooks; two Angular copies break DI and zones.', '<code>requiredVersion</code> and <code>strictVersion</code> control mismatches.', 'Framework upgrades become a coordinated event.'],
    see: 'microfrontends-module-federation' },
  { q: 'How do micro-frontends communicate with each other?', lv: 'int',
    a: 'Keep communication small and loosely coupled. Use the URL for shared state where possible, browser custom events or a tiny event bus for notifications, and props or attributes passed by the shell. Avoid a shared global store, because it couples teams together again.',
    pts: ['Treat events as a public, versioned contract.', 'Each micro-frontend fetches its own data from its own backend.', 'Auth tokens come from a shared, small auth module.'],
    code: { l: 'js', c: `// checkout app
window.dispatchEvent(new CustomEvent('cart:updated', { detail: { count: 3 } }));
// header app
window.addEventListener('cart:updated', (e) => setBadge(e.detail.count));`, noRun: true },
    see: 'microfrontends-communication' },
  { q: 'How does routing work across micro-frontends?', lv: 'int',
    a: 'Usually the shell owns the top-level routes and decides which micro-frontend to load for each path, like <code>/checkout/*</code>. Each micro-frontend then handles its own sub-routes. Everyone must use the same browser history so back and forward work, and navigation between parts should go through the shell.',
    pts: ['Avoid two routers fighting over the same URL.', 'Deep links must work after a full reload.'],
    see: 'microfrontends-communication' },
  { q: 'How do you avoid CSS conflicts between micro-frontends?', lv: 'int',
    a: 'Scope each team\'s styles: use CSS Modules, a unique class prefix per app, framework style encapsulation, or Shadow DOM with web components. Share a design system with tokens for a consistent look, and avoid global resets or styling bare elements in a micro-frontend.',
    pts: ['Global CSS from one team can break another team\'s page.', 'Design tokens keep visuals consistent without shared CSS.'],
    see: 'microfrontends-rules' },
  { q: 'How do you keep independent deploys from breaking the whole app?', lv: 'int',
    a: 'Treat the boundary between shell and micro-frontend as a versioned contract: exposed modules, props, events and routes. Use contract tests and end-to-end smoke tests, load remotes from a manifest so you can roll one back quickly, and wrap each remote in an error boundary so a failure shows a fallback instead of a blank page.',
    pts: ['Backward-compatible changes only, or version the contract.', 'Each remote failing alone is better than everything failing.'],
    see: 'microfrontends-rules' },
  { q: 'What performance problems do micro-frontends cause, and how do you limit them?', lv: 'adv',
    a: 'Common problems are duplicated libraries, many extra requests for remote entries and chunks, waterfalls where the shell loads before the remotes start, and multiple frameworks on one page. Limit them with shared singletons, a performance budget per team, preloading remotes the user is likely to need, and one main framework.',
    pts: ['Measure Core Web Vitals for the composed page, not per app.', 'Server-side composition can help first load.'],
    see: 'microfrontends-tradeoffs' },
  { q: 'How do you test a micro-frontend system?', lv: 'adv',
    a: 'Each team tests its micro-frontend alone with unit and component tests, plus contract tests for what it exposes and consumes. A small set of end-to-end tests runs against the composed app in a staging environment to check integration: loading, routing, auth and events. Keep the end-to-end set small, because it is slow and shared.',
    pts: ['Run the remote inside a test shell locally.', 'Test the fallback when a remote fails to load.'],
    see: 'microfrontends-tradeoffs' },
  { q: 'What are import maps, and how do they relate to micro-frontends?', lv: 'adv',
    a: 'An import map is a JSON block in the page that tells the browser which URL to load for a bare module name, like <code>"checkout"</code>. A shell can load native ES module micro-frontends by name and switch versions by changing the map, without rebuilding. It is a standard browser feature, unlike bundler-specific Module Federation.',
    pts: ['Supported in all modern browsers.', 'Sharing a dependency means pointing every app at the same URL.'],
    code: { l: 'html', c: `<script type="importmap">
{ "imports": { "checkout": "https://cdn.example.com/checkout/v42/index.js" } }
</script>` },
    see: 'microfrontends-how' },
];

I['vue-svelte'] = [
  { q: 'How does reactivity work in Vue?', lv: 'beg', top: true,
    a: 'Vue wraps state in reactive objects using JavaScript Proxies. When a component renders, Vue records which reactive values it reads. When one of them changes, Vue knows exactly which components and computed values depend on it and updates only those. You create state with <code>ref()</code> or <code>reactive()</code>.',
    pts: ['Fine-grained dependency tracking, like Angular signals.', 'No need to call a setter; you just assign.', 'Vue still uses a virtual DOM to patch each component.'],
    code: { l: 'ts', c: `const count = ref(0);
const double = computed(() => count.value * 2);
count.value++; // double updates automatically` },
    see: 'vue-svelte-vue' },
  { q: 'How is Svelte different from React and Vue?', lv: 'beg', top: true,
    a: 'Svelte is a compiler. It turns your components into plain JavaScript that updates the DOM directly at build time, so there is no virtual DOM and only a small runtime. In Svelte 5 you mark reactive state with runes like <code>$state</code>, and the compiler wires up the updates.',
    pts: ['Small bundles and fast updates.', 'Less boilerplate.', 'Smaller ecosystem and job market than React.'],
    code: { l: 'html', c: `<script>
  let count = $state(0);
  let double = $derived(count * 2);
</script>
<button onclick={() => count++}>{count} / {double}</button>` },
    see: 'vue-svelte-svelte' },
  { q: 'Compare the reactivity models of React, Angular, Vue and Svelte.', lv: 'beg', top: true,
    a: 'React re-runs the component function when state changes and diffs a virtual DOM. Angular now uses signals with fine-grained tracking, and older code relies on Zone.js checks. Vue tracks reads through Proxies and re-renders only the affected components. Svelte compiles reactivity into direct DOM updates. The trend is toward fine-grained, signal-like reactivity.',
    pts: ['React: explicit setters, re-render subtree.', 'Angular, Vue, Svelte 5: signal-style dependency tracking.', 'Choice is often about team, ecosystem and hiring more than speed.'],
    see: 'vue-svelte-compare' },
  { q: 'What is the difference between <code>ref</code> and <code>reactive</code> in Vue?', lv: 'int',
    a: '<code>ref</code> wraps any value, including primitives, and you access it through <code>.value</code> in script; templates unwrap it for you. <code>reactive</code> makes an object deeply reactive and you use it directly, but it only works for objects, and you lose reactivity if you destructure it or replace the whole object. The Vue docs recommend <code>ref</code> as the default.',
    pts: ['Destructuring a reactive object gives plain values; use <code>toRefs</code>.', 'Reassigning a reactive variable breaks the link.'],
    code: { l: 'ts', c: `const state = reactive({ count: 0 });
let { count } = state;   // plain number, not reactive
const { count: c } = toRefs(state); // c.value stays linked` },
    see: 'vue-svelte-vue-deep' },
  { q: 'When do you use <code>computed</code> and when <code>watch</code> in Vue?', lv: 'int',
    a: 'Use <code>computed</code> to derive a value from other state; it is cached and read-only. Use <code>watch</code> to run a side effect when something changes, like fetching data when an id changes or saving to localStorage. Do not use <code>watch</code> to keep one piece of state in sync with another; that is what computed is for.',
    pts: ['Same idea as computed vs effect in Angular, or derived values vs useEffect in React.', '<code>watchEffect</code> tracks dependencies automatically.'],
    see: 'vue-svelte-vue-deep' },
  { q: 'What are the Options API and the Composition API in Vue?', lv: 'int',
    a: 'The Options API organises a component by option type: <code>data</code>, <code>methods</code>, <code>computed</code>. The Composition API, usually with <code>&lt;script setup&gt;</code>, organises code by feature using functions like <code>ref</code> and <code>computed</code>, and lets you extract logic into composables. The Composition API scales better and has better TypeScript support.',
    pts: ['Composables are Vue\'s version of React custom hooks.', 'Both APIs are supported; new projects mostly use Composition.'],
    see: 'vue-svelte-vue-deep' },
  { q: 'What is a composable in Vue?', lv: 'int',
    a: 'A composable is a function, usually named <code>useSomething</code>, that uses the Composition API to hold and reuse stateful logic, like tracking the mouse position or fetching data. Each component that calls it gets its own state. It is Vue\'s version of a React custom hook.',
    pts: ['Return refs so the caller keeps reactivity.', 'Clean up listeners in <code>onUnmounted</code> inside the composable.', 'VueUse is a popular library of ready-made composables.'],
    code: { l: 'ts', c: `export function useMouse() {
  const x = ref(0), y = ref(0);
  const move = (e: MouseEvent) => { x.value = e.pageX; y.value = e.pageY; };
  onMounted(() => window.addEventListener('mousemove', move));
  onUnmounted(() => window.removeEventListener('mousemove', move));
  return { x, y };
}` },
    see: 'vue-svelte-vue-deep' },
  { q: 'What are Svelte 5 runes?', lv: 'int',
    a: 'Runes are special compiler keywords that start with <code>$</code>. <code>$state</code> declares reactive state, <code>$derived</code> computes a value from it, <code>$effect</code> runs side effects, and <code>$props</code> reads component props. They replaced the older implicit rules, like <code>$:</code> labels, and they also work in <code>.svelte.js</code> files, so reactive logic can be shared outside components.',
    pts: ['Signals under the hood.', 'More explicit than Svelte 4, easier to reason about.'],
    see: 'vue-svelte-svelte-deep' },
  { q: 'What are Pinia, Nuxt and SvelteKit?', lv: 'int',
    a: 'Pinia is the official state management library for Vue: simple stores with state, getters and actions, and good TypeScript and DevTools support. Nuxt is the full-stack framework for Vue, and SvelteKit is the one for Svelte; both are like Next.js, with file-based routing, server rendering, data loading and deployment adapters.',
    pts: ['Pinia replaced Vuex.', 'SvelteKit load functions fetch data for a page on the server or client.'],
    see: 'vue-svelte-vue-deep' },
  { q: 'Write a tiny reactive system like Vue\'s. How does dependency tracking work?', lv: 'adv',
    a: 'When an effect runs, set it as the "current" effect. A Proxy <code>get</code> trap records that the current effect depends on that property; a <code>set</code> trap re-runs every effect that depends on it. This is the core of Vue\'s reactivity, and signals work in a very similar way.',
    pts: ['Track on read, trigger on write.', 'Real systems also batch updates and clean up old dependencies.'],
    code: { l: 'js', c: `let active = null;
const deps = new Map();
function reactive(obj) {
  return new Proxy(obj, {
    get(t, k) { if (active) (deps.get(k) || deps.set(k, new Set()).get(k)).add(active); return t[k]; },
    set(t, k, v) { t[k] = v; (deps.get(k) || []).forEach(fn => fn()); return true; },
  });
}
function effect(fn) { active = fn; fn(); active = null; }

const state = reactive({ count: 1 });
effect(() => console.log('count is', state.count));
state.count = 2;` },
    see: 'vue-svelte-vue-deep' },
  { q: 'Your team knows Angular. A new project could use Vue, Svelte or React. How do you choose?', lv: 'adv',
    a: 'Choose based on the team, hiring, ecosystem and project needs more than benchmarks. React has the largest ecosystem and hiring pool. Angular gives a complete, opinionated structure for big teams. Vue is approachable and has a good full-stack story with Nuxt. Svelte gives small bundles and simple code, but has a smaller ecosystem. For an Angular team, staying with Angular is often the cheapest choice unless there is a clear reason.',
    pts: ['Consider long-term maintenance and available libraries.', 'Build a small spike before committing.'],
    bad: 'Picking the framework that wins a benchmark. Real apps are rarely limited by framework speed.',
    see: 'vue-svelte-compare' },
  { q: 'What are common reactivity gotchas in Vue and Svelte?', lv: 'adv',
    a: 'In Vue: destructuring a reactive object or props loses reactivity, and replacing a <code>reactive</code> variable breaks the link. In Svelte 5: values read outside a tracking context are snapshots, and using <code>$effect</code> to sync state instead of <code>$derived</code> causes extra updates and loops. In both, mutating state inside a computed or derived value is a bug.',
    pts: ['Use <code>toRefs</code> or keep the object whole in Vue.', 'Prefer derived values over effects in all frameworks.'],
    see: 'vue-svelte-checklist' },
];

I.mobile = [
  { q: 'What are the options for building a mobile app, and how do you choose?', lv: 'beg', top: true,
    a: 'There are four main options: a PWA (website that can be installed), a web app inside a native shell like Capacitor, a cross-platform native framework like React Native or Flutter, and fully native apps in Swift and Kotlin. Choose by what the app needs: device features, performance, team skills, budget and whether it must be in the app stores.',
    pts: ['PWA: cheapest, limited device access, especially on iOS.', 'Capacitor: reuse a web app and skills.', 'React Native or Flutter: native UI, one codebase.', 'Native: best performance and platform features, two codebases.'],
    see: 'mobile-options' },
  { q: 'Compare React Native, Flutter and Capacitor.', lv: 'beg', top: true,
    a: 'React Native uses JavaScript or TypeScript and React, and renders real native UI components. Flutter uses Dart and draws every pixel with its own rendering engine, so it looks the same on all platforms. Capacitor runs your existing web app in a native WebView and gives plugins for device features. React Native suits React teams, Flutter suits teams wanting pixel-perfect custom UI, Capacitor suits teams with a web app already.',
    pts: ['Capacitor: fastest to ship for web teams; UI is web, not native.', 'Flutter: consistent UI, strong performance, new language for most web devs.', 'React Native: native feel, large ecosystem, shares knowledge with React web.'],
    see: 'mobile-options' },
  { q: 'What is Capacitor, and when is it a good fit?', lv: 'beg',
    a: 'Capacitor wraps a web app, built with Angular, React or anything else, into native iOS and Android projects. The app runs in a WebView, and plugins give JavaScript access to the camera, files, push notifications and other native features. It is a good fit for content and form-based apps when you already have web skills or a web app.',
    pts: ['You still get native projects to open in Xcode and Android Studio.', 'Animations and long lists may feel less smooth than native.', 'Ionic gives mobile-style UI components on top.'],
    see: 'mobile-capacitor' },
  { q: 'How does React Native render UI?', lv: 'int',
    a: 'Your React components run in a JavaScript engine (usually Hermes). React Native turns elements like <code>&lt;View&gt;</code> and <code>&lt;Text&gt;</code> into real native views. The New Architecture, now the default, uses JSI for direct, synchronous calls between JavaScript and native code instead of the old asynchronous bridge, plus the Fabric renderer and TurboModules.',
    pts: ['No HTML or CSS; styles are a CSS-like subset in JavaScript.', 'Expo is the recommended way to start a project.', 'Heavy JavaScript work can still block the JS thread and make the UI lag.'],
    see: 'mobile-react-native' },
  { q: 'How do you make a mobile app work offline?', lv: 'int', top: true,
    a: 'Store data locally, for example in SQLite, and read from the local store first so the app works with no network. Queue changes made offline and sync them when the connection comes back, with retries and ids so the server can ignore duplicates. Decide how to resolve conflicts, like last write wins or merging per field, and show the user sync status.',
    pts: ['Local database as the source the UI reads.', 'Sync in the background with exponential backoff.', 'Conflict rules must be agreed with the backend.'],
    see: 'mobile-mobile-concerns' },
  { q: 'How do push notifications work on mobile?', lv: 'int',
    a: 'The app asks the user for permission and gets a device token from the platform service: APNs on iOS, Firebase Cloud Messaging on Android (FCM can also send to iOS). The app sends that token to your backend. To notify a user, your server sends a message to APNs or FCM with that token, and the platform delivers it, even if the app is closed.',
    pts: ['Tokens change; update them on app start.', 'Remove tokens the service reports as invalid.', 'Ask for permission at a moment the user understands why.'],
    see: 'mobile-mobile-concerns' },
  { q: 'What is involved in releasing an app to the App Store and Google Play?', lv: 'int', top: true,
    a: 'You need developer accounts, signed builds (certificates and provisioning profiles on iOS, a signing key on Android), store listings with screenshots and a privacy policy, and you must pass review, which can take hours to days. Use beta channels like TestFlight and Play internal testing first, and roll out in stages so you can stop a bad release.',
    pts: ['Automate builds and uploads with Fastlane, Expo EAS or CI.', 'You cannot roll back a store release; you ship a new version.', 'Users update slowly, so old versions stay in use for months.'],
    see: 'mobile-release-mobile' },
  { q: 'What are over-the-air (OTA) updates, and what are their limits?', lv: 'int',
    a: 'OTA updates, like Expo Updates or Capacitor live updates, download a new JavaScript and asset bundle without a store release, so you can fix bugs within hours. They cannot change native code or native dependencies, and store rules forbid using them to change the app\'s main purpose or add features that avoid review.',
    pts: ['Each OTA bundle must match the native version it runs on.', 'Have a rollback plan for a bad bundle.'],
    see: 'mobile-release-mobile' },
  { q: 'Where should a mobile app store tokens and secrets?', lv: 'int',
    a: 'Store auth tokens in the platform\'s secure storage: the iOS Keychain or the Android Keystore (through libraries like Expo SecureStore). Never put API secrets in the app binary, because anyone can extract them; anything secret must stay on your backend. Use short-lived access tokens with refresh tokens.',
    pts: ['AsyncStorage and localStorage are not encrypted.', 'An app is a public client, like a browser.'],
    bad: 'Saying the code is compiled so the key is safe. Apps can be decompiled easily.',
    see: 'mobile-mobile-backend' },
  { q: 'What are deep links, and how do universal links or app links differ from custom URL schemes?', lv: 'int',
    a: 'A deep link opens a specific screen in the app. A custom scheme, like <code>myapp://order/42</code>, is easy but any app can claim it and it fails if the app is not installed. Universal Links on iOS and App Links on Android use normal https URLs verified by a file on your domain, so only your app can open them and the browser opens the website if the app is missing.',
    pts: ['Verified links are safer and give a web fallback.', 'Needed for password reset emails and marketing links.'],
    see: 'mobile-mobile-concerns' },
  { q: 'How do you keep the backend working for old app versions?', lv: 'adv',
    a: 'Assume old versions will call your API for months or years, because users do not update. Make API changes backward compatible, version the API when you must break it, and send the app version in a header so you can see who still uses what. Keep a minimum supported version and a forced-update screen for when an old version must stop working.',
    pts: ['Add fields, do not rename or remove them.', 'Feature flags let you turn features on without a release.', 'Remote config can show an "update required" screen.'],
    see: 'mobile-mobile-backend' },
  { q: 'A long list in a React Native app scrolls badly. What do you check?', lv: 'adv',
    a: 'First check that it uses a virtualized list, like <code>FlatList</code> or <code>FlashList</code>, not a <code>ScrollView</code> with a map. Then reduce work per row: memoize row components, use stable keys, avoid inline functions and big images, and provide fixed item sizes where possible. Profile in a release build, because debug builds are much slower.',
    pts: ['FlashList recycles views and is often much faster.', 'Resize images on the server or CDN.', 'Keep heavy JavaScript off the JS thread during scrolling.'],
    see: 'mobile-react-native' },
  { q: 'When would you choose fully native apps over a cross-platform framework?', lv: 'adv',
    a: 'Choose native when the app depends on deep platform features or top performance, like advanced camera, AR, heavy graphics, complex background work, or new OS features on day one, and when you can afford two teams. For most business apps, cross-platform gives one codebase and is good enough, and you can still write native modules for the few parts that need it.',
    pts: ['Cross-platform still needs some native knowledge.', 'Kotlin Multiplatform can share logic while keeping native UI.'],
    see: 'mobile-native-basics' },
];
})(window.SCHOOL_INTERVIEW = window.SCHOOL_INTERVIEW || {});
