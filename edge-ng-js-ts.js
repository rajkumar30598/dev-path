(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ============================ ANGULAR: edge concepts ============================ */
D.angular = (D.angular || []).concat([
{ after: 'binding', id: 'templates-advanced', t: 'ng-template, ng-container and ngTemplateOutlet',
  b: `<ul><li><code>&lt;ng-container&gt;</code>: groups elements without adding a DOM node (useful around <code>@if</code> or for structural directives).</li><li><code>&lt;ng-template #ref&gt;</code>: a piece of template that is <b>not rendered</b> until something stamps it out.</li><li><code>[ngTemplateOutlet]</code>: renders a template, optionally with a <b>context</b> object; <code>let-x</code> reads values from it (<code>$implicit</code> is the default).</li><li>Pass templates into components as inputs to let parents customise rows, empty states or headers.</li></ul>`,
  ex: { l: 'ts', c: `
@Component({
  selector: 'app-list',
  imports: [NgTemplateOutlet],
  template: \`
    @for (item of items(); track item.id) {
      <ng-container *ngTemplateOutlet="row() ?? defaultRow; context: { $implicit: item, index: $index }" />
    }
    <ng-template #defaultRow let-item let-i="index">{{ i + 1 }}. {{ item.name }}</ng-template>
  \`,
})
export class ListComponent {
  items = input.required<{ id: string; name: string }[]>();
  row = input<TemplateRef<unknown> | null>(null);
}

// parent: <app-list [items]="lists()" [row]="custom" />
//         <ng-template #custom let-item><b>{{ item.name }}</b></ng-template>` } },
{ id: 'templates-edge', t: 'Template Edge Cases',
  b: `<ul><li><code>@for</code> context variables: <code>$index</code>, <code>$first</code>, <code>$last</code>, <code>$even</code>, <code>$odd</code>, <code>$count</code>; alias them: <code>@for (t of tasks(); track t.id; let i = $index)</code>.</li><li><code>@if (user(); as u)</code>: alias the result.</li><li><code>@switch</code> with <code>@default</code>; <code>@default never;</code> makes the compiler check every union case is handled.</li><li>Safe navigation <code>user?.name</code>, non-null assertion <code>user!.name</code>, and <code>$any()</code> to escape type checking (avoid).</li><li><b>Impure pipes</b> (<code>pure: false</code>) run on every change detection: expensive.</li><li><code>strictTemplates</code> in tsconfig type-checks templates like TypeScript.</li><li><code>@defer</code> has <code>prefetch on idle</code> and, with incremental hydration, <code>hydrate on viewport</code>.</li></ul>`,
  ex: { l: 'html', c: `
@for (t of tasks(); track t.id; let i = $index, last = $last) {
  <li [class.last]="last">{{ i + 1 }} of {{ $count }} · {{ t.title }}</li>
}

@if (currentUser(); as u) { <p>Hi {{ u.name }}</p> } @else { <p>Not signed in</p> }

@switch (status()) {
  @case ('open') { Waiting }
  @case ('done') { Finished }
  @default never;
}` } },
{ after: 'communication', id: 'content-queries', t: 'viewChildren, contentChild and contentChildren',
  b: `<ul><li><code>viewChild</code> / <code>viewChildren</code>: elements or components in <b>your own template</b>.</li><li><code>contentChild</code> / <code>contentChildren</code>: things the <b>parent projected</b> into your <code>&lt;ng-content&gt;</code>.</li><li>All return signals; read them after render (in <code>computed</code>, <code>effect</code> or <code>afterNextRender</code>).</li><li><code>{ read: ElementRef }</code> picks what to return; <code>{ descendants: true }</code> searches deeper for content queries.</li></ul>`,
  ex: { l: 'ts', c: `
@Component({
  selector: 'app-tabs',
  template: \`<nav>@for (t of tabs(); track t) { <button (click)="active.set(t)">{{ t.label() }}</button> }</nav><ng-content />\`,
})
export class Tabs {
  tabs = contentChildren(Tab);               // <app-tab> elements projected by the parent
  active = linkedSignal(() => this.tabs()[0]);
}` } },
{ id: 'dynamic', t: 'Dynamic Components',
  b: `<p>Create components at runtime when you don't know which one until data arrives (widgets from config, dialogs, plugin UIs).</p>
<ul><li><code>NgComponentOutlet</code> in the template: <code>*ngComponentOutlet="widgetType(); inputs: widgetInputs()"</code>.</li><li><code>ViewContainerRef.createComponent(Type)</code> in code, then <code>ref.setInput('name', value)</code>.</li><li>Destroy what you create (<code>ref.destroy()</code>) or it leaks.</li><li>Lazy-load the component class with <code>import()</code> first.</li></ul>`,
  ex: { l: 'ts', c: `
@Component({ selector: 'app-widget-host', template: '<ng-container #slot />' })
export class WidgetHost {
  private slot = viewChild.required('slot', { read: ViewContainerRef });
  config = input.required<{ type: string; props: Record<string, unknown> }>();

  constructor() {
    effect(async () => {
      const { config } = this;
      const { ChartWidget } = await import('./chart-widget');
      this.slot().clear();
      const ref = this.slot().createComponent(ChartWidget);
      for (const [k, v] of Object.entries(config().props)) ref.setInput(k, v);
    });
  }
}` } },
{ id: 'encapsulation', t: 'View Encapsulation and Host Styling',
  b: `<div class="tw"><table><tr><th>Mode</th><th>Effect</th></tr>
<tr><td><code>Emulated</code> (default)</td><td>Styles scoped with generated attributes</td></tr>
<tr><td><code>ShadowDom</code></td><td>Real Shadow DOM; outside styles can't reach in</td></tr>
<tr><td><code>None</code></td><td>Styles become global (leak everywhere)</td></tr></table></div>
<ul><li><code>:host</code>, <code>:host(.active)</code>, <code>:host-context(.dark)</code> style the component element based on itself or its ancestors.</li><li>Restyle child library components through CSS variables/tokens they expose; <code>::ng-deep</code> is deprecated and breaks encapsulation.</li></ul>` },
{ after: 'directives', id: 'structural', t: 'Writing a Structural Directive',
  b: `<p>A structural directive decides whether and how often to stamp out its <code>&lt;ng-template&gt;</code>, using <code>TemplateRef</code> (what to render) and <code>ViewContainerRef</code> (where).</p>`,
  ex: { l: 'ts', c: `
@Directive({ selector: '[appIfPermission]' })
export class IfPermissionDirective {
  private tpl = inject(TemplateRef<unknown>);
  private vcr = inject(ViewContainerRef);
  private rbac = inject(RbacService);
  permission = input.required<string>({ alias: 'appIfPermission' });

  constructor() {
    effect(() => {
      this.vcr.clear();
      if (this.rbac.has(this.permission())) this.vcr.createEmbeddedView(this.tpl);
    });
  }
}

// <button *appIfPermission="'lists:create'">New list</button>` } },
{ id: 'host-directives', t: 'Host Directives, ElementRef and Renderer2',
  b: `<ul><li><code>hostDirectives</code>: compose behaviour into a component without inheritance (e.g. add a tooltip and focus ring to every button).</li><li><code>host: { '(keydown.enter)': 'open()', '[attr.role]': '"button"' }</code>: bind on the host element.</li><li><code>ElementRef.nativeElement</code> gives the DOM element; avoid direct DOM changes where a binding works.</li><li><code>Renderer2</code> changes the DOM in a platform-safe way (works with SSR).</li></ul>`,
  ex: { l: 'ts', c: `
@Directive({ selector: '[appPressable]', host: { tabindex: '0', '(keydown.enter)': 'pressed.emit()', '(click)': 'pressed.emit()' } })
export class Pressable { pressed = output<void>(); }

@Component({
  selector: 'app-card-action',
  hostDirectives: [{ directive: Pressable, outputs: ['pressed'] }],
  template: '<ng-content />',
})
export class CardAction {}` } },
{ after: 'signals-deep', id: 'signals-edge', t: 'Signals: Edge Cases',
  b: `<ul><li><b>Equality</b>: <code>signal(obj, { equal: (a, b) =&gt; a.id === b.id })</code> controls when a change notifies.</li><li>Mutating an object inside a signal doesn't notify; always <code>set</code>/<code>update</code> with a new object.</li><li><code>effect((onCleanup) =&gt; { … onCleanup(() =&gt; clearInterval(t)); })</code> cleans up before the next run.</li><li>Effects run asynchronously during change detection; don't rely on them for synchronous state.</li><li><code>input(…, { transform: booleanAttribute, alias: 'disabled' })</code>.</li><li><code>toSignal(obs$, { requireSync: true })</code> for observables that emit immediately; <code>toObservable(sig)</code> the other way; <code>outputFromObservable()</code>.</li><li><code>resource({ params, loader: ({ params, abortSignal }) =&gt; … })</code> cancels stale requests.</li><li>Writing to signals inside <code>computed</code> is an error; inside effects it is allowed but often a smell.</li></ul>` },
{ after: 'change-detection', id: 'cd-manual', t: 'ChangeDetectorRef and NgZone',
  b: `<ul><li><code>markForCheck()</code>: mark an OnPush component dirty (when data changed outside its inputs).</li><li><code>detectChanges()</code>: run change detection for this component now.</li><li><code>detach()</code> / <code>reattach()</code>: take a component out of automatic checking (rare, for very hot views).</li><li><code>NgZone.runOutsideAngular()</code> (zone apps): run high-frequency work (mousemove, animation frames) without triggering app-wide checks; re-enter with <code>run()</code>.</li><li><b>NG0100 ExpressionChangedAfterItHasBeenChecked</b>: a value changed during checking; move the change earlier or derive it with <code>computed</code>.</li></ul>` },
{ after: 'di-deep', id: 'injection-context', t: 'Injection Context and DestroyRef',
  b: `<ul><li><code>inject()</code> only works in an <b>injection context</b>: field initialisers, constructors, factory functions, guards/resolvers/interceptors.</li><li>Outside it (inside a callback), use <code>runInInjectionContext(injector, () =&gt; inject(X))</code>.</li><li><code>DestroyRef.onDestroy(fn)</code> registers clean-up from anywhere you can inject it; <code>takeUntilDestroyed()</code> uses it.</li><li><code>assertInInjectionContext()</code> for helper functions that call <code>inject()</code>.</li></ul>`,
  ex: { l: 'ts', c: `
export function injectPolling(ms: number, fn: () => void) {
  assertInInjectionContext(injectPolling);
  const id = setInterval(fn, ms);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
}

export class Dashboard {
  constructor() { injectPolling(30_000, () => this.reload()); }
}` } },
{ id: 'providers-advanced', t: 'Advanced Providers',
  b: `<ul><li><b>multi providers</b>: many values for one token (<code>{ provide: VALIDATORS, useValue: x, multi: true }</code>); interceptors and initializers work this way.</li><li><code>useExisting</code>: alias one token to another instance.</li><li><code>forwardRef(() =&gt; X)</code>: refer to a class defined later in the file.</li><li><code>viewProviders</code>: visible to the component's view but not to projected content.</li><li><b>Route-level providers</b> (<code>providers</code> on a route) create an environment injector for that feature.</li><li><code>EnvironmentInjector</code> vs <code>ElementInjector</code>: app/route level vs component tree.</li><li>Resolution modifiers: <code>{ optional, self, skipSelf, host }</code>.</li></ul>`,
  ex: { l: 'ts', c: `
export const ROW_ACTIONS = new InjectionToken<RowAction[]>('ROW_ACTIONS');

providers: [
  { provide: ROW_ACTIONS, useValue: { id: 'edit', label: 'Edit' }, multi: true },
  { provide: ROW_ACTIONS, useValue: { id: 'delete', label: 'Delete' }, multi: true },
]

const actions = inject(ROW_ACTIONS);              // [edit, delete]
const parentForm = inject(FormGroupDirective, { optional: true, skipSelf: true });` } },
{ id: 'app-init', t: 'App Initializers and Error Handling',
  b: `<ul><li><code>provideAppInitializer(() =&gt; inject(Config).load())</code>: run (and await) setup before the app renders, e.g. loading runtime config.</li><li>A custom <code>ErrorHandler</code> catches uncaught errors: log them with context, show a friendly message.</li><li><code>provideBrowserGlobalErrorListeners()</code> also reports errors from outside Angular.</li></ul>`,
  ex: { l: 'ts', c: `
@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private logger = inject(Logger);
  handleError(error: unknown) {
    this.logger.error('Unhandled UI error', error);
  }
}

providers: [
  provideAppInitializer(() => inject(RuntimeConfig).load()),
  { provide: ErrorHandler, useClass: AppErrorHandler },
]` } },
{ after: 'routing-deep', id: 'router-advanced', t: 'Router: Advanced Features',
  b: `<ul><li><b>Router events</b> (<code>NavigationStart</code>, <code>NavigationEnd</code>, <code>NavigationError</code>) for loading bars and analytics.</li><li><b>Preloading</b>: <code>withPreloading(PreloadAllModules)</code> or a custom strategy loads lazy routes in the background.</li><li><code>withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })</code>.</li><li><code>TitleStrategy</code>: set the browser tab title from route data.</li><li><code>RouteReuseStrategy</code>: keep component instances alive between navigations (tab-like UIs).</li><li><b>Named outlets</b> (<code>&lt;router-outlet name="panel"&gt;</code>) for side panels.</li><li>Custom <code>matcher</code>, functional <code>redirectTo</code>, <code>withViewTransitions()</code>, <code>runGuardsAndResolvers</code>.</li></ul>` },
{ after: 'http-deep', id: 'http-advanced', t: 'HTTP: Advanced Features',
  b: `<ul><li><code>HttpContextToken</code>: per-request flags read by interceptors (skip auth, skip error toast, retry count).</li><li>Interceptors run in the order they are provided; responses come back in reverse.</li><li>Upload/download progress: <code>reportProgress: true, observe: 'events'</code>.</li><li><code>observe: 'response'</code> to read headers and status.</li><li><code>responseType: 'blob'</code> for file downloads.</li><li><code>withFetch()</code> uses the Fetch API (recommended with SSR); the HTTP transfer cache avoids repeating SSR requests in the browser.</li><li><code>withXsrfConfiguration()</code> for cookie-based CSRF tokens.</li></ul>`,
  ex: { l: 'ts', c: `
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

this.http.get('/api/health', { context: new HttpContext().set(SKIP_ERROR_TOAST, true) });

export const errorToastInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(catchError(err => {
    if (!req.context.get(SKIP_ERROR_TOAST)) inject(Toast).error('Something went wrong');
    return throwError(() => err);
  }));` } },
{ after: 'forms-deep', id: 'cva', t: 'Custom Form Controls (ControlValueAccessor)',
  b: `<p>Make your own component behave like a native input inside <code>formControl</code> and <code>ngModel</code>.</p>`,
  ex: { l: 'ts', c: `
@Component({
  selector: 'app-rating',
  template: \`@for (n of [1, 2, 3, 4, 5]; track n) {
    <button type="button" [disabled]="disabled()" (click)="pick(n)" [attr.aria-pressed]="n <= value()">★</button>
  }\`,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RatingComponent), multi: true }],
})
export class RatingComponent implements ControlValueAccessor {
  value = signal(0);
  disabled = signal(false);
  private onChange: (v: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(v: number | null) { this.value.set(v ?? 0); }
  registerOnChange(fn: (v: number) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) { this.onTouched = fn; }
  setDisabledState(d: boolean) { this.disabled.set(d); }

  pick(n: number) { this.value.set(n); this.onChange(n); this.onTouched(); }
}` } },
{ id: 'forms-edge', t: 'Forms: Edge Cases',
  b: `<ul><li><b>Async validators</b> run after sync ones pass; debounce them and return <code>null</code> or an error map.</li><li><code>updateOn: 'blur' | 'submit'</code> reduces validation noise.</li><li><code>valueChanges</code> / <code>statusChanges</code> streams; <code>getRawValue()</code> includes disabled controls, <code>value</code> doesn't.</li><li><code>setValue</code> (all fields) vs <code>patchValue</code> (some); <code>{ emitEvent: false }</code> to avoid loops.</li><li><code>setErrors()</code> for server-side errors on a field.</li><li><code>FormRecord</code> for dynamic keys; <code>nonNullable</code> so <code>reset()</code> returns defaults instead of null.</li><li>Disable controls through the form API, not the <code>disabled</code> attribute.</li></ul>`,
  ex: { l: 'ts', c: `
const nameAvailable = (api: ListApi): AsyncValidatorFn => (c) =>
  timer(300).pipe(switchMap(() => api.nameExists(c.value)), map(exists => (exists ? { taken: true } : null)));

name = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required],
  asyncValidators: [nameAvailable(inject(ListApi))],
  updateOn: 'blur',
});

// show a server error on the field
this.form.controls.name.setErrors({ server: 'This name is reserved' });` } },
{ after: 'performance', id: 'cdk', t: 'Angular CDK Essentials',
  b: `<div class="tw"><table><tr><th>CDK module</th><th>Gives you</th></tr>
<tr><td>Overlay / Portal</td><td>Floating panels, dropdowns, tooltips, dialogs positioned relative to an element</td></tr>
<tr><td>Dialog</td><td>Accessible modal dialogs with focus trap</td></tr>
<tr><td>Drag and drop</td><td>Reorderable lists and transfer between lists</td></tr>
<tr><td>Scrolling</td><td>Virtual scroll for long lists</td></tr>
<tr><td>A11y</td><td>FocusTrap, LiveAnnouncer, FocusMonitor, keyboard list managers</td></tr>
<tr><td>Layout</td><td>BreakpointObserver for responsive logic</td></tr>
<tr><td>Table / Tree / Listbox / Menu</td><td>Unstyled, accessible building blocks</td></tr></table></div>`,
  ex: { l: 'html', c: `
<cdk-virtual-scroll-viewport itemSize="40" style="height:400px">
  <div *cdkVirtualFor="let row of rows; trackBy: trackById">{{ row.title }}</div>
</cdk-virtual-scroll-viewport>

<ul cdkDropList (cdkDropListDropped)="drop($event)">
  @for (step of steps(); track step.id) { <li cdkDrag>{{ step.name }}</li> }
</ul>` } },
{ after: 'ssr', id: 'animations', t: 'Animations',
  b: `<ul><li>Prefer CSS transitions and keyframes for most UI motion.</li><li>Newer Angular has <code>animate.enter</code> / <code>animate.leave</code> to apply CSS classes when elements enter or leave the DOM.</li><li>The older <code>@angular/animations</code> package (<code>trigger</code>, <code>state</code>, <code>transition</code>) still works for complex sequences.</li><li>Respect <code>prefers-reduced-motion</code>.</li></ul>`,
  ex: { l: 'html', c: `
@if (open()) {
  <div class="panel" animate.enter="slide-in" animate.leave="slide-out">Details…</div>
}
<!-- CSS: .slide-in { animation: slideIn .2s ease-out; } .slide-out { animation: slideOut .15s ease-in; } -->` } },
{ id: 'i18n-builtin', t: 'Built-in i18n with $localize',
  b: `<ul><li>Mark text with <code>i18n</code> attributes in templates and <code>$localize</code> in code.</li><li><code>ng extract-i18n</code> creates translation files (XLIFF/JSON).</li><li>Build one bundle per locale (fast, static) or use a runtime library (ngx-translate, Transloco) to switch language without reloading.</li><li>ICU expressions handle plurals and choices.</li></ul>`,
  ex: { l: 'html', c: `
<h1 i18n="@@listsTitle">Custom lists</h1>
<p i18n>{count, plural, =0 {No lists} =1 {One list} other {{{count}} lists}}</p>
<!-- in code: const msg = $localize\`:@@saved:List saved\`; -->` } },
{ id: 'security-deep', t: 'Security: Sanitisation, CSP and XSRF',
  b: `<ul><li>Angular sanitises values bound to <code>innerHTML</code>, <code>href</code>, <code>src</code> and <code>style</code>; <code>DomSanitizer.bypassSecurityTrust*</code> turns it off for one value.</li><li><b>Trusted Types</b> can be enforced by the browser to block unsafe DOM writes.</li><li>For a strict Content-Security-Policy, give Angular a nonce with <code>ngCspNonce</code> or <code>CSP_NONCE</code>.</li><li><code>HttpClient</code> sends XSRF tokens from a cookie automatically for same-origin mutating requests (configurable).</li><li>Never pass user input to <code>bypassSecurityTrust*</code>, <code>eval</code> or dynamic component selectors.</li></ul>` },
{ after: 'libraries', id: 'elements', t: 'Angular Elements',
  b: `<p><code>createCustomElement(Component, { injector })</code> turns an Angular component into a standard web component (<code>&lt;task-widget&gt;</code>) that any page or framework can use. Useful for embedding widgets into non-Angular sites.</p>`,
  ex: { l: 'ts', c: `
const app = await createApplication({ providers: [provideHttpClient()] });
customElements.define('task-widget', createCustomElement(TaskWidget, { injector: app.injector }));
// any HTML page: <task-widget project-id="p-42"></task-widget>` } },
{ id: 'build-config', t: 'Build Configuration',
  b: `<ul><li><code>angular.json</code> <b>configurations</b> (development, production): optimisation, source maps, output hashing.</li><li><b>Budgets</b> fail the build when bundles grow too large.</li><li><code>fileReplacements</code> swap environment files per build (prefer runtime config for URLs).</li><li>The modern <b>application builder</b> uses esbuild and Vite: fast builds and dev server.</li><li><code>ng build --stats-json</code> + a bundle analyser show what makes bundles big.</li><li>Path aliases in tsconfig; <code>allowedCommonJsDependencies</code> to silence known warnings.</li></ul>`,
  ex: { l: 'json', c: `
"configurations": {
  "production": {
    "budgets": [
      { "type": "initial", "maximumWarning": "1mb", "maximumError": "2mb" },
      { "type": "anyComponentStyle", "maximumWarning": "8kb" }
    ],
    "outputHashing": "all"
  },
  "development": { "optimization": false, "sourceMap": true }
}` } },
{ id: 'schematics', t: 'CLI, Schematics and Migrations',
  b: `<ul><li><code>ng generate component|service|guard|interceptor|pipe|directive</code> with options like <code>--skip-tests</code>.</li><li><code>ng add &lt;package&gt;</code> installs and configures libraries.</li><li><code>ng update @angular/core @angular/cli</code> upgrades versions and runs automatic code migrations.</li><li>Built-in migrations: <code>ng generate @angular/core:control-flow</code>, <code>:signal-inputs</code>, <code>:inject</code>, <code>:standalone</code>.</li><li>You can write your own schematics to generate team-standard code.</li></ul>` },
{ id: 'debugging', t: 'Debugging Angular and Common Errors',
  b: `<ul><li><b>Angular DevTools</b> (browser extension): component tree, inputs, signals graph, change-detection profiler, injector tree.</li><li>In the console: <code>ng.getComponent($0)</code> returns the component of the selected element.</li></ul>
<div class="tw"><table><tr><th>Error</th><th>Usually means</th></tr>
<tr><td>NG0100 ExpressionChangedAfterItHasBeenChecked</td><td>A value changed during change detection</td></tr>
<tr><td>NG0200 Circular dependency in DI</td><td>Two services inject each other</td></tr>
<tr><td>NG0201 No provider for X</td><td>Not provided where it is injected</td></tr>
<tr><td>NG0203 inject() must be called from an injection context</td><td>inject() inside a callback</td></tr>
<tr><td>NG0950 Required input is accessed before a value is set</td><td>Reading input.required() in the constructor</td></tr>
<tr><td>NG8001 'x' is not a known element</td><td>Component not added to <code>imports</code></td></tr>
<tr><td>NG0955 / duplicate keys in @for</td><td><code>track</code> expression isn't unique</td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'Angular Concept Checklist',
  b: checklist('angular', [
    ['Basics', [['Project structure, bootstrapping, standalone', 'structure', 'Project Structure'], ['Components and templates', 'components', 'Components'], ['Interpolation, property, attribute, class, style, event, two-way binding, #ref, @let', 'binding', 'Template Binding'], ['@if, @for, @switch, @defer', 'control-flow', 'Control Flow'], ['Pipes (built-in, custom, pure/impure)', 'pipes', 'Pipes'], ['Services and DI basics', 'services', 'Services'], ['Routing basics', 'routing', 'Routing'], ['HttpClient and interceptors', 'http', 'HTTP'], ['Reactive forms', 'forms', 'Forms']]],
    ['Intermediate', [['input / output / model, ng-content', 'communication', 'Component Communication'], ['Lifecycle hooks, afterNextRender, DestroyRef', 'lifecycle', 'Lifecycle'], ['Signals, computed, effect', 'signals', 'Signals'], ['linkedSignal, resource, httpResource, untracked', 'signals-deep', 'Signals in Depth'], ['Attribute directives, host bindings', 'directives', 'Directives'], ['Lazy loading and @defer triggers', 'defer', '@defer'], ['DI: tokens, useValue/useClass/useFactory, hierarchy', 'di-deep', 'DI in Depth'], ['Route params, guards, resolvers, child routes', 'routing-deep', 'Routing in Depth'], ['HTTP errors, retry, testing', 'http-deep', 'HTTP in Depth'], ['Typed forms, FormArray, custom validators', 'forms-deep', 'Forms in Depth'], ['State in services and stores', 'state', 'State Management'], ['Testing with TestBed', 'testing', 'Testing']]],
    ['Advanced', [['ng-template, ng-container, ngTemplateOutlet', 'templates-advanced', 'Templates Advanced'], ['@for context vars, aliases, strictTemplates', 'templates-edge', 'Template Edge Cases'], ['viewChildren, contentChild(ren)', 'content-queries', 'Content Queries'], ['Dynamic components', 'dynamic', 'Dynamic Components'], ['View encapsulation, :host, :host-context', 'encapsulation', 'Encapsulation'], ['Custom structural directives', 'structural', 'Structural Directives'], ['hostDirectives, ElementRef, Renderer2', 'host-directives', 'Host Directives'], ['Signal equality, effect cleanup, input transforms, interop', 'signals-edge', 'Signals Edge Cases'], ['Zone vs zoneless, OnPush', 'change-detection', 'Change Detection'], ['ChangeDetectorRef, NgZone, NG0100', 'cd-manual', 'Manual Change Detection'], ['Injection context, runInInjectionContext', 'injection-context', 'Injection Context'], ['multi, useExisting, forwardRef, viewProviders, modifiers', 'providers-advanced', 'Advanced Providers'], ['App initializers, ErrorHandler', 'app-init', 'Initializers & Errors'], ['Router events, preloading, title/reuse strategies, named outlets', 'router-advanced', 'Router Advanced'], ['HttpContext, progress, blobs, withFetch, XSRF', 'http-advanced', 'HTTP Advanced'], ['ControlValueAccessor', 'cva', 'Custom Form Controls'], ['Async validators, updateOn, patch vs set, FormRecord', 'forms-edge', 'Forms Edge Cases']]],
    ['Expert and ecosystem', [['CDK: overlay, virtual scroll, drag-drop, a11y', 'cdk', 'CDK'], ['Performance techniques', 'performance', 'Performance'], ['Security, sanitisation, CSP, XSRF', 'security-deep', 'Security Deep'], ['SSR and hydration', 'ssr', 'SSR'], ['Animations', 'animations', 'Animations'], ['i18n with $localize, accessibility', 'i18n-builtin', 'i18n'], ['Libraries and public APIs', 'libraries', 'Libraries'], ['Angular Elements', 'elements', 'Angular Elements'], ['Build configuration and budgets', 'build-config', 'Build Configuration'], ['CLI, schematics, migrations', 'schematics', 'Schematics'], ['DevTools and NG error codes', 'debugging', 'Debugging']]]
  ]) }
]);

/* ============================ JAVASCRIPT: edge concepts ============================ */
D.js = (D.js || []).concat([
{ after: 'operators', id: 'coercion', t: 'Types, Coercion and Equality Rules',
  b: `<ul><li>Primitive types: string, number, bigint, boolean, undefined, null, symbol. Everything else is an object.</li><li><code>typeof null === 'object'</code> (a historic bug); <code>Array.isArray</code> to detect arrays.</li><li><code>==</code> converts types; <code>===</code> doesn't; <code>Object.is</code> also distinguishes <code>NaN</code> and <code>-0</code>.</li><li>Primitives are copied by value; objects by reference.</li><li><code>+"3"</code> → 3, <code>"3" + 1</code> → "31", <code>[] + {}</code> → "[object Object]": be explicit with <code>Number()</code> and <code>String()</code>.</li></ul>`,
  ex: { l: 'js', c: `
console.log(typeof null, typeof [], Array.isArray([]));
console.log(NaN === NaN, Object.is(NaN, NaN), 0 === -0, Object.is(0, -0));
console.log("3" + 1, "3" - 1, +"3" + 1);
const a = { n: 1 }; const b = a; b.n = 2; console.log(a.n);   // 2: same object` }, run: true },
{ after: 'classes', id: 'prototypes', t: 'Prototypes and Property Descriptors',
  b: `<ul><li>Every object has a hidden link to a <b>prototype</b>; property lookups walk that chain.</li><li>Classes are syntax over prototypes: methods live on <code>Class.prototype</code>.</li><li><code>Object.create(proto)</code>, <code>Object.getPrototypeOf</code>.</li><li><b>Property descriptors</b>: <code>writable</code>, <code>enumerable</code>, <code>configurable</code>, and getters/setters via <code>Object.defineProperty</code>.</li><li><code>Object.freeze</code> (shallow, no changes), <code>seal</code> (no new keys), <code>preventExtensions</code>.</li></ul>`,
  ex: { l: 'js', c: `
class Task { complete() { this.done = true; } }
const t = new Task();
console.log(Object.getPrototypeOf(t) === Task.prototype, "complete" in t, t.hasOwnProperty("complete"));

const cfg = Object.freeze({ api: "/api", nested: { retries: 2 } });
cfg.api = "changed"; cfg.nested.retries = 9;
console.log(cfg.api, cfg.nested.retries);      // "/api" 9  (freeze is shallow)

const o = {};
Object.defineProperty(o, "id", { value: 7, writable: false, enumerable: false });
console.log(o.id, Object.keys(o));` }, run: true },
{ id: 'symbols-iterables', t: 'Symbols and the Iteration Protocol',
  b: `<ul><li>A <b>Symbol</b> is a unique key that can't clash with other property names.</li><li><b>Well-known symbols</b> customise language behaviour: <code>Symbol.iterator</code> (for…of), <code>Symbol.asyncIterator</code>, <code>Symbol.toPrimitive</code>.</li><li>Anything with <code>[Symbol.iterator]()</code> returning <code>{ next() }</code> works with <code>for…of</code>, spread and destructuring.</li></ul>`,
  ex: { l: 'js', c: `
class Page {
  constructor(items) { this.items = items; }
  *[Symbol.iterator]() { yield* this.items; }
}
const page = new Page(["a", "b", "c"]);
console.log([...page]);
for (const x of page) console.log("item", x);

const secret = Symbol("internal");
const obj = { [secret]: 42, visible: 1 };
console.log(Object.keys(obj), obj[secret]);` }, run: true },
{ id: 'proxy-reflect', t: 'Proxy and Reflect',
  b: `<p>A <b>Proxy</b> wraps an object and intercepts operations (get, set, delete, has, function calls). <b>Reflect</b> provides the default behaviour to forward to. Used for validation, logging, reactive systems (Vue's reactivity is built on Proxy) and mocks.</p>`,
  ex: { l: 'js', c: `
function validated(target) {
  return new Proxy(target, {
    set(obj, key, value) {
      if (key === "priority" && ![1, 2, 3].includes(value)) throw new Error("priority must be 1-3");
      console.log("set", key, "=", value);
      return Reflect.set(obj, key, value);
    },
  });
}
const task = validated({ title: "Review" });
task.priority = 2;
try { task.priority = 9; } catch (e) { console.log(e.message); }` }, run: true },
{ after: 'strings', id: 'tagged', t: 'Tagged Templates and Raw Strings',
  b: `<p>A <b>tag function</b> receives the literal parts and the values of a template literal separately. Used for safe SQL builders, HTML escaping, i18n (<code>$localize</code>) and styled components.</p>`,
  ex: { l: 'js', c: `
function sql(strings, ...values) {
  const text = strings.reduce((acc, s, i) => acc + "$" + i + s);
  return { text, values };
}
const tenant = "org-a'; DROP TABLE task;--";
console.log(sql\`SELECT * FROM task WHERE tenant = \${tenant} AND done = \${false}\`);
console.log(String.raw\`C:\\new\\folder\`);` }, run: true },
{ after: 'numbers-dates', id: 'binary-data', t: 'BigInt, Typed Arrays and Binary Data',
  b: `<ul><li><b>BigInt</b> (<code>123n</code>) for integers beyond 2⁵³ (big ids, money in minor units at huge scale). Can't mix with Number without converting.</li><li><b>ArrayBuffer</b> is raw memory; <b>typed arrays</b> (<code>Uint8Array</code>, <code>Float32Array</code>) and <code>DataView</code> read it.</li><li>Files, images, crypto and WebSockets use binary data; <code>TextEncoder</code>/<code>TextDecoder</code> convert text.</li></ul>`,
  ex: { l: 'js', c: `
console.log(Number.MAX_SAFE_INTEGER + 2, 9007199254740993n + 2n);
const bytes = new TextEncoder().encode("Tasks");
console.log(bytes, new TextDecoder().decode(bytes));
const buf = new ArrayBuffer(4); new DataView(buf).setUint32(0, 0xdeadbeef);
console.log([...new Uint8Array(buf)].map(b => b.toString(16)));` }, run: true },
{ after: 'collections', id: 'weak', t: 'WeakMap, WeakRef and Memory',
  b: `<ul><li><b>WeakMap/WeakSet</b>: keys are objects held weakly; when the object is gone, the entry disappears. Good for caching data about DOM nodes or objects you don't own.</li><li><b>WeakRef</b> and <b>FinalizationRegistry</b>: advanced, rarely needed; garbage collection timing is unpredictable.</li><li>Common leaks: forgotten timers and listeners, growing global maps, closures holding big objects, detached DOM nodes.</li><li><code>structuredClone(value)</code> makes deep copies (Maps, Dates, nested objects).</li></ul>`,
  ex: { l: 'js', c: `
const meta = new WeakMap();
let row = { id: 1 };
meta.set(row, { renderedAt: Date.now() });
console.log(meta.has(row));
row = null;                       // entry can now be garbage-collected

const original = { when: new Date(0), tags: new Set(["a"]), nested: { n: 1 } };
const copy = structuredClone(original);
copy.nested.n = 2;
console.log(original.nested.n, copy.when instanceof Date, copy.tags.has("a"));` }, run: true },
{ after: 'promises-deep', id: 'async-iteration', t: 'Async Iteration, Errors and AbortSignal',
  b: `<ul><li><code>for await (const chunk of stream)</code> consumes async iterables (paged APIs, streams).</li><li><code>async function*</code> creates them.</li><li><code>new Error(msg, { cause })</code> keeps the original error; <code>AggregateError</code> from <code>Promise.any</code>.</li><li><code>AbortSignal.timeout(ms)</code> and <code>AbortSignal.any([...])</code> for cancellation.</li><li>Unhandled rejections: always await or <code>.catch</code>.</li></ul>`,
  ex: { l: 'js', c: `
async function* pages() {
  for (let p = 1; p <= 3; p++) { await new Promise(r => setTimeout(r, 50)); yield [p * 10, p * 10 + 1]; }
}
(async () => {
  for await (const items of pages()) console.log("page", items);
  try {
    try { JSON.parse("{bad"); } catch (e) { throw new Error("Could not read settings", { cause: e }); }
  } catch (e) { console.log(e.message, "<- caused by:", e.cause.name); }
})();` }, run: true },
{ after: 'modules', id: 'modules-edge', t: 'Modules: Dynamic Import, import.meta, Top-Level Await',
  b: `<ul><li><code>await import('./chart.js')</code> loads code on demand (lazy routes use this).</li><li><code>import.meta.url</code>: the current module's URL (replace <code>__dirname</code> in ES modules).</li><li><b>Top-level await</b> in ES modules: <code>const config = await load();</code>.</li><li>Default vs named exports; re-exports (<code>export * from</code>); circular imports give <code>undefined</code> at load time.</li><li><b>Strict mode</b> is always on in modules and classes.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'JavaScript Concept Checklist',
  b: checklist('js', [
    ['Basics', [['Running JS, console', 'intro', 'Introduction'], ['Variables and types', 'variables', 'Variables'], ['Operators, ?? and ?.', 'operators', 'Operators'], ['Types, coercion and equality', 'coercion', 'Coercion'], ['Loops', 'loops', 'Loops'], ['Strings and template literals', 'strings', 'Strings'], ['Numbers, Math, dates, Intl', 'numbers-dates', 'Numbers & Dates'], ['Functions', 'functions', 'Functions'], ['Arrays and objects', 'arrays-objects', 'Arrays & Objects']]],
    ['Intermediate', [['Scope, hoisting, closures', 'scope', 'Scope'], ['this, bind, arrow functions', 'this', 'this'], ['Destructuring, spread, rest', 'destructuring', 'Destructuring'], ['Map, Set, object helpers', 'collections', 'Collections'], ['Classes and inheritance', 'classes', 'Classes'], ['DOM and events', 'dom', 'DOM'], ['Bubbling, delegation, preventDefault', 'events-deep', 'Events'], ['Promises and async/await', 'async', 'Async'], ['Promise.all/allSettled/race', 'promises-deep', 'Promise Combinators'], ['JSON and fetch', 'json-fetch', 'JSON & fetch'], ['Modules', 'modules', 'Modules'], ['Browser APIs', 'browser-apis', 'Browser APIs']]],
    ['Advanced', [['Event loop, micro/macrotasks', 'event-loop', 'Event Loop'], ['Prototypes, descriptors, freeze', 'prototypes', 'Prototypes'], ['Symbols and iteration protocol', 'symbols-iterables', 'Symbols'], ['Generators', 'generators', 'Generators'], ['Async iteration, error cause, AbortSignal', 'async-iteration', 'Async Iteration'], ['Proxy and Reflect', 'proxy-reflect', 'Proxy'], ['Tagged templates', 'tagged', 'Tagged Templates'], ['BigInt and binary data', 'binary-data', 'Binary Data'], ['WeakMap, WeakRef, memory, structuredClone', 'weak', 'Memory'], ['Dynamic import, import.meta, top-level await', 'modules-edge', 'Modules Edge'], ['Regular expressions', 'regex', 'Regex'], ['Debounce, throttle, immutability', 'patterns-fp', 'Patterns'], ['Web Workers and performance', 'workers-storage', 'Workers']]]
  ]) }
]);

/* ============================ TYPESCRIPT: edge concepts ============================ */
D.ts = (D.ts || []).concat([
{ after: 'functions', id: 'this-assert', t: 'Assertion Functions, this Types and Overloads',
  b: `<ul><li><b>Assertion functions</b> narrow by throwing: <code>function assert(x: unknown): asserts x is string</code>.</li><li><code>this</code> parameter types make methods safe when passed around.</li><li><b>Overloads</b>: several signatures, one implementation; the implementation signature isn't visible to callers.</li></ul>`,
  ex: { l: 'ts', c: `
function assertDefined<T>(v: T, name: string): asserts v is NonNullable<T> {
  if (v == null) throw new Error(name + ' is required');
}
const id = new URLSearchParams(location.search).get('id');
assertDefined(id, 'id');
id.toUpperCase();                     // id is string here

function parse(v: string): number;
function parse(v: string[]): number[];
function parse(v: string | string[]) { return Array.isArray(v) ? v.map(Number) : Number(v); }` } },
{ after: 'unions', id: 'tuples', t: 'Tuples, Readonly and Index Signatures',
  b: `<ul><li><b>Tuples</b>: fixed-length typed arrays <code>[string, number]</code>, with labels <code>[id: string, count: number]</code>, optional and rest elements.</li><li><code>readonly string[]</code> / <code>ReadonlyArray</code> forbid mutation.</li><li><b>Index signatures</b>: <code>{ [key: string]: number }</code>; turn on <code>noUncheckedIndexedAccess</code> so lookups include <code>undefined</code>.</li><li><b>Intersections</b> <code>A &amp; B</code> combine types.</li></ul>`,
  ex: { l: 'ts', c: `
type Entry = [id: string, count: number];
const pairs: readonly Entry[] = [['a', 1], ['b', 2]];
// pairs.push(['c', 3]);           // error: readonly

const counts: Record<string, number> = { open: 3 };
const done = counts['done'];        // number | undefined with noUncheckedIndexedAccess

type Audited = { createdBy: string; createdAt: string };
type AuditedTask = Task & Audited;` } },
{ after: 'generics', id: 'generics-deep', t: 'Generic Constraints, Defaults and infer',
  b: `<ul><li>Constraints: <code>&lt;T extends { id: string }&gt;</code>.</li><li>Defaults: <code>&lt;T = unknown&gt;</code>.</li><li><code>infer</code> pulls a type out inside a conditional type.</li><li>Distributive conditional types apply to each union member; wrap in <code>[T]</code> to stop it.</li><li><code>const</code> type parameters keep literal types: <code>function f&lt;const T&gt;(x: T)</code>.</li></ul>`,
  ex: { l: 'ts', c: `
function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map(i => [i.id, i]));
}

type ElementOf<T> = T extends readonly (infer U)[] ? U : never;
type X = ElementOf<string[]>;                 // string

type Params<F> = F extends (...args: infer A) => unknown ? A : never;
type P = Params<(id: string, n: number) => void>;   // [id: string, n: number]` } },
{ after: 'advanced-types', id: 'branded', t: 'Branded Types and Exhaustiveness',
  b: `<ul><li><b>Branded types</b> stop mixing values that share a base type: a <code>TenantId</code> can't be passed where a <code>UserId</code> is expected.</li><li><b>Exhaustiveness checks</b> with <code>never</code> make the compiler flag unhandled union cases.</li><li><code>satisfies</code> + <code>as const</code> for config objects that stay precise.</li></ul>`,
  ex: { l: 'ts', c: `
type Brand<T, B extends string> = T & { readonly __brand: B };
type TenantId = Brand<string, 'TenantId'>;
type UserId = Brand<string, 'UserId'>;

const asTenantId = (s: string) => s as TenantId;
function loadTasks(tenant: TenantId) { /* … */ }

const user = 'u-1' as UserId;
// loadTasks(user);                 // error: UserId is not TenantId
loadTasks(asTenantId('org-a'));` } },
{ after: 'oop', id: 'decorators', t: 'Decorators: Legacy vs Standard',
  b: `<ul><li>Angular and NestJS use <b>experimental (legacy) decorators</b> (<code>experimentalDecorators</code> + <code>emitDecoratorMetadata</code> in tsconfig); DI reads constructor parameter types from the emitted metadata.</li><li>TypeScript 5+ also supports <b>standard (TC39) decorators</b>, with a different API and no parameter decorators.</li><li>Don't mix the two in one project; follow the framework's setting.</li></ul>`,
  ex: { l: 'ts', c: `
// Standard decorator (TS 5+, without experimentalDecorators)
function logged<This, A extends unknown[], R>(fn: (this: This, ...a: A) => R, ctx: ClassMethodDecoratorContext) {
  return function (this: This, ...args: A): R {
    console.log('call', String(ctx.name));
    return fn.apply(this, args);
  };
}
class Service { @logged save() { /* … */ } }` } },
{ after: 'declarations', id: 'merging', t: 'Declaration Merging and Module Augmentation',
  b: `<ul><li>Two <code>interface</code> declarations with the same name <b>merge</b>.</li><li><b>Module augmentation</b> adds fields to a library's types (e.g. a <code>user</code> on Express's <code>Request</code>).</li><li><code>type</code> aliases don't merge; interfaces do.</li><li><b>Namespaces</b> are an older way to group code; prefer ES modules.</li></ul>`,
  ex: { l: 'ts', c: `
// types/express.d.ts
import 'express';
declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: string; tenantId: string };
  }
}` } },
{ id: 'strict-flags', t: 'Compiler Flags That Matter',
  b: `<div class="tw"><table><tr><th>Flag</th><th>Catches</th></tr>
<tr><td><code>strict</code></td><td>Turns on the strict family below</td></tr>
<tr><td><code>strictNullChecks</code></td><td>Using values that may be null/undefined</td></tr>
<tr><td><code>noImplicitAny</code></td><td>Untyped parameters silently becoming any</td></tr>
<tr><td><code>noUncheckedIndexedAccess</code></td><td>Array/record lookups that may be undefined</td></tr>
<tr><td><code>exactOptionalPropertyTypes</code></td><td>Setting optional props to undefined explicitly</td></tr>
<tr><td><code>noImplicitOverride</code></td><td>Overriding methods without <code>override</code></td></tr>
<tr><td><code>noFallthroughCasesInSwitch</code></td><td>Missing <code>break</code></td></tr>
<tr><td><code>verbatimModuleSyntax</code> / <code>isolatedModules</code></td><td>Imports that break per-file compilers (esbuild, swc)</td></tr>
<tr><td><code>module</code> / <code>moduleResolution: nodenext | bundler</code></td><td>How imports are resolved (ESM needs .js endings with nodenext)</td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'TypeScript Concept Checklist',
  b: checklist('ts', [
    ['Basics', [['Why TypeScript, compile step', 'why', 'Why TS'], ['Basic types, interfaces, optional fields', 'types', 'Types'], ['Inference, any, unknown, never, void', 'inference', 'Inference'], ['Typing functions', 'functions', 'Functions'], ['Unions and narrowing', 'unions', 'Unions']]],
    ['Intermediate', [['Tuples, readonly, index signatures, intersections', 'tuples', 'Tuples'], ['Literal types, enums, as const, satisfies', 'literals-enums', 'Literals & Enums'], ['Type guards, discriminated unions', 'guards', 'Guards'], ['Generics', 'generics', 'Generics'], ['Utility types', 'utility', 'Utility Types'], ['Classes and decorators', 'classes', 'Classes'], ['Access modifiers, abstract, implements', 'oop', 'OOP'], ['tsconfig and strict', 'tsconfig', 'tsconfig']]],
    ['Advanced', [['Assertion functions, this types, overloads', 'this-assert', 'Assertions & Overloads'], ['Constraints, defaults, infer, const generics', 'generics-deep', 'Generics Deep'], ['keyof, typeof, mapped, conditional, template literal types', 'advanced-types', 'Advanced Types'], ['Branded types, exhaustiveness', 'branded', 'Branded Types'], ['Legacy vs standard decorators', 'decorators', 'Decorators'], ['Declaration files, @types, import type', 'declarations', 'Declarations'], ['Declaration merging, module augmentation', 'merging', 'Augmentation'], ['Compiler flags', 'strict-flags', 'Compiler Flags']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
