window.SCHOOL_TRACKS = (window.SCHOOL_TRACKS || []).concat([{
id: 'start', name: 'Start Here', topics: [

/* =================== COMPUTER & DEV BASICS =================== */
{ id: 'basics', name: 'How Software Works', level: 'beg', blurb: 'No experience needed: frontend, backend, database, server and cloud in plain words.', lessons: [
{ id: 'big-picture', t: 'The Big Picture',
  b: `<p>Every app you use has the same few parts. Learn these five words and the rest of this site will make sense.</p>
<div class="tw"><table><tr><th>Part</th><th>What it is</th><th>Restaurant version</th></tr>
<tr><td><b>Frontend</b></td><td>What you see and click in the browser.</td><td>The dining room and the menu.</td></tr>
<tr><td><b>Backend</b></td><td>Programs on a server that do the work and apply the rules.</td><td>The kitchen.</td></tr>
<tr><td><b>Database</b></td><td>Where data is stored safely.</td><td>The store room.</td></tr>
<tr><td><b>Server</b></td><td>A computer that runs the backend all day.</td><td>The building the kitchen is in.</td></tr>
<tr><td><b>Cloud</b></td><td>Servers you rent from a company like Microsoft (Azure).</td><td>Renting a building instead of buying one.</td></tr></table></div>
<p><b>Full-stack</b> means you can build the frontend and the backend. <b>DevOps</b> means you can package, deliver and run the software safely.</p>
<h3>What happens when you click "Save" in a web app</h3>
<ol class="flow"><li><span>The frontend (in your browser) sends a message to the backend over the internet.</span></li><li><span>The backend checks who you are and whether you are allowed.</span></li><li><span>It saves the data in the database.</span></li><li><span>It sends back "done", and the frontend shows the result.</span></li></ol>` },

{ id: 'code', t: 'What Code Is',
  b: `<p><b>Code</b> is a set of written instructions a computer follows exactly. It is plain text in files, written in a programming language such as TypeScript.</p>
<ul><li>A <b>programming language</b> has strict grammar. One missing bracket and the computer refuses to run it.</li><li>A <b>program</b> is code that runs. A <b>library</b> is code other programs reuse.</li><li><b>Compiling</b> or <b>building</b> turns the code you write into the form the computer runs.</li><li>A <b>bug</b> is code that does something other than what was intended.</li></ul>
<div class="life"><b>Real-life example</b><p>A recipe. It must be precise: "add 200 g sugar", not "add some sugar". The cook (computer) follows it word for word, even if the recipe is wrong.</p></div>` },

{ id: 'files', t: 'Files, Folders and Paths',
  b: `<p>All code lives in <b>files</b> inside <b>folders</b> (also called directories). A <b>path</b> is the address of a file.</p>
<ul><li>Absolute path: from the top of the disk, like <code>/Users/you/code/my-app/package.json</code>.</li><li>Relative path: from where you are now, like <code>apps/api/src/main.ts</code>.</li><li><code>.</code> means "this folder", <code>..</code> means "the folder above".</li><li>Files that start with a dot (<code>.env</code>, <code>.gitignore</code>) are <b>hidden</b> by default.</li><li>The <b>extension</b> says what kind of file it is: <code>.ts</code> TypeScript, <code>.html</code>, <code>.json</code> data, <code>.yaml</code> configuration, <code>.md</code> documentation.</li></ul>` },

{ id: 'terminal', t: 'Your First Terminal Session',
  b: `<p>The <b>terminal</b> is a window where you type commands instead of clicking. Developers use it all day.</p>
<ul><li><b>Mac</b>: press Cmd+Space, type "Terminal", press Enter.</li><li><b>Windows</b>: install WSL (see <a href="#setup-windows">Windows setup</a>) and open "Ubuntu".</li></ul>
<p>You will see a <b>prompt</b> ending in <code>$</code> or <code>%</code>. Type a command after it and press Enter. In this site, never type the <code>$</code> itself.</p>
<div class="step-box"><b>Try these now</b><p>Type each line and press Enter. Read what comes back.</p></div>`,
  ex: { l: 'bash', c: `
pwd                 # where am I?
ls                  # what is in this folder?
cd Desktop          # go into Desktop
cd ..               # go back up
mkdir practice      # make a folder
cd practice
echo "hello" > note.txt   # create a file with text
cat note.txt        # show the file` },
  b2: '' },

{ id: 'keys', t: 'Terminal Survival Keys',
  b: `<div class="tw"><table><tr><th>Key</th><th>What it does</th></tr>
<tr><td><b>Ctrl+C</b></td><td>Stop the running program. Use it to stop a server.</td></tr>
<tr><td><b>Up arrow</b></td><td>Show the previous command again.</td></tr>
<tr><td><b>Tab</b></td><td>Auto-complete a file or folder name.</td></tr>
<tr><td><b>Ctrl+L</b> or <code>clear</code></td><td>Clear the screen.</td></tr>
<tr><td><b>q</b></td><td>Quit a viewer like <code>less</code> or <code>git log</code>.</td></tr>
<tr><td><b>Cmd+T / Ctrl+Shift+T</b></td><td>Open a new terminal tab. You will often run the backend in one tab and the frontend in another.</td></tr></table></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Closing the terminal window stops everything running in it.</li><li>Pasting a command with the leading <code>$</code>.</li><li>Running a command in the wrong folder. Check with <code>pwd</code> first.</li></ul></div>` },

{ id: 'editor', t: 'Your Code Editor (VS Code)',
  b: `<p>A <b>code editor</b> is where you read and write code. Most of the team uses <b>Visual Studio Code</b>.</p>
<ol class="flow"><li><span>Download it from code.visualstudio.com and install it.</span></li><li><span>File → Open Folder → choose your project folder.</span></li><li><span>The left panel shows files. Cmd/Ctrl+P finds a file by name. Cmd/Ctrl+Shift+F searches text in all files.</span></li><li><span>View → Terminal opens a terminal inside the editor, already in the project folder.</span></li><li><span>Install extensions: "Angular Language Service", "Docker", "YAML", "GitLens".</span></li></ol>
<p><b>Tip:</b> hold Cmd (Mac) or Ctrl (Windows) and click a function name to jump to where it is defined. This is the fastest way to learn a codebase.</p>` },

{ id: 'errors', t: 'Reading Errors and Asking for Help',
  b: `<p>Errors are normal. Every developer sees dozens a day. The skill is reading them calmly.</p>
<ol class="flow"><li><span><b>Read the first red line and the last red line.</b> The message usually says exactly what is wrong: "port 3000 already in use", "cannot find module", "connection refused".</span></li><li><span><b>Find the file and line number</b> in the error (like <code>task.service.ts:42</code>) and open it.</span></li><li><span><b>Search the exact message</b> on the web, in quotes.</span></li><li><span><b>Check the obvious:</b> is Docker running? Are you in the right folder? Did you save the file?</span></li><li><span><b>Ask with context:</b> what you ran, what you expected, the full error text, and what you already tried.</span></li></ol>
<div class="mistake"><b>Never paste</b><ul><li>Passwords, tokens, <code>.env</code> or <code>.npmrc</code> contents into chats or websites.</li></ul></div>` }
]},

/* =================== SETUP =================== */
{ id: 'setup', name: 'Install Your Toolkit', level: 'beg', blurb: 'Step-by-step install of git, Node, bun, Docker, just and VS Code on Mac or Windows.', lessons: [
{ id: 'what', t: 'What You Will Install and Why',
  b: `<div class="tw"><table><tr><th>Tool</th><th>Why you need it</th></tr>
<tr><td><b>Homebrew</b> (Mac)</td><td>An installer for developer tools.</td></tr>
<tr><td><b>git</b></td><td>Downloads the code and tracks your changes.</td></tr>
<tr><td><b>Node.js 26</b></td><td>Runs the backend and build tools. Use the version your project asks for (many projects pin it in <code>.nvmrc</code>).</td></tr>
<tr><td><b>bun 1.4.4</b></td><td>Installs packages and runs project scripts.</td></tr>
<tr><td><b>Docker Desktop</b></td><td>Runs the database, RabbitMQ and Redis on your laptop.</td></tr>
<tr><td><b>just</b></td><td>Runs short project commands from a <code>justfile</code>.</td></tr>
<tr><td><b>VS Code</b></td><td>Your editor.</td></tr></table></div>` },

{ id: 'mac', t: 'Install on macOS',
  b: `<p>Open Terminal and run these one block at a time. Wait for each to finish.</p>
<div class="step-box"><b>Step 1 · Apple developer tools and Homebrew</b><p>The first command opens an install window; click Install. The second installs Homebrew (it asks for your Mac password; typing shows nothing, that is normal).</p></div>
<pre><code>xcode-select --install
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"</code></pre>
<p>At the end Homebrew prints two "Next steps" lines to add it to your PATH. Copy and run them.</p>
<div class="step-box"><b>Step 2 · git, just and a Node version manager</b></div>
<pre><code>brew install git just fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
fnm install 26
fnm default 26</code></pre>
<div class="step-box"><b>Step 3 · bun</b></div>
<pre><code>curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.4"
source ~/.zshrc</code></pre>
<div class="step-box"><b>Step 4 · Docker Desktop and VS Code</b></div>
<pre><code>brew install --cask docker visual-studio-code
open -a Docker</code></pre>
<p>Docker Desktop must be <b>running</b> (whale icon in the menu bar) whenever you work. In its Settings → Resources, give it at least 8 GB of memory.</p>` },

{ id: 'windows', t: 'Install on Windows (WSL)',
  b: `<p>Most project scripts are written for Linux and macOS. On Windows, use <b>WSL</b> (Windows Subsystem for Linux), which gives you a real Ubuntu inside Windows.</p>
<ol class="flow"><li><span>Open PowerShell <b>as Administrator</b> and run <code>wsl --install</code>. Restart when asked.</span></li><li><span>Open "Ubuntu" from the Start menu and create a Linux username and password.</span></li><li><span>Install Docker Desktop for Windows and tick "Use the WSL 2 based engine" and your Ubuntu distro under Resources → WSL Integration.</span></li><li><span>Install VS Code for Windows plus the "WSL" extension. Open your project with <code>code .</code> from Ubuntu.</span></li><li><span>Inside Ubuntu, run the commands below.</span></li></ol>
<pre><code>sudo apt update && sudo apt install -y git curl unzip build-essential
curl -fsSL https://fnm.vercel.app/install | bash
source ~/.bashrc
fnm install 26 && fnm default 26
curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.4"
curl --proto '=https' --tlsv1.2 -sSf https://just.systems/install.sh | bash -s -- --to ~/.local/bin
source ~/.bashrc</code></pre>
<p><b>Important:</b> keep your code inside the Linux file system (for example <code>~/code/my-app</code>), not under <code>/mnt/c</code>. It is many times faster.</p>` },

{ id: 'git-config', t: 'Set Up git',
  b: `<p>Tell git who you are. This name and email appear on every commit.</p>
<pre><code>git config --global user.name "Your Name"
git config --global user.email "you@company.com"
git config --global pull.rebase true
git config --global init.defaultBranch main</code></pre>
<p>To download code from Bitbucket you need access. Ask your lead to add you to the repository, then create an <b>app password</b> or <b>SSH key</b> in your Bitbucket settings, following Bitbucket's own guide.</p>` },

{ id: 'verify', t: 'Check Everything Works',
  b: `<p>Run each command. Every one should print a version number, not "command not found".</p>
<pre><code>git --version
node --version      # must start with v26
bun --version       # 1.4.4
docker --version
docker info         # must NOT say "Cannot connect to the Docker daemon"
just --version</code></pre>
<p>Many projects ship a check script (for example <code>just doctor</code> or <code>npm run doctor</code>) that runs these checks for you.</p>
<div class="mistake"><b>If something is missing</b><ul><li><b>command not found</b> right after installing: close the terminal and open a new one, so it reloads your PATH.</li><li><b>Wrong Node version</b>: run <code>fnm use 26</code>.</li><li><b>Docker daemon not running</b>: start Docker Desktop and wait for the whale icon to stop animating.</li></ul></div>` }
]},

/* =================== DAILY WORKFLOW =================== */
{ id: 'workflow', name: 'A Developer\'s Day', level: 'beg', blurb: 'From a Jira ticket to code in production: branch, code, test, PR, review, deploy, verify.', lessons: [
{ id: 'ticket', t: 'Step 1 · Understand the Ticket',
  b: `<p>Work arrives as a <b>Jira ticket</b> with a key like <code>APP-1234</code>.</p>
<ol class="flow"><li><span>Read the description and the <b>expected result</b>. That is what QA will test.</span></li><li><span>Reproduce the problem locally before changing anything.</span></li><li><span>Find the code: search for text you see on screen, or the API URL from DevTools.</span></li><li><span>If anything is unclear, ask in the ticket before you start.</span></li></ol>` },

{ id: 'branch', t: 'Step 2 · Branch and Code',
  b: `<pre><code>git checkout main && git pull
git checkout -b bugfix/APP-1234-short-description
# make your change, save files
git status              # see what changed
git diff                # see exactly how</code></pre>
<p>Make the smallest change that fixes the ticket. Keep unrelated clean-ups for another ticket.</p>` },

{ id: 'test', t: 'Step 3 · Test Your Change',
  b: `<ol class="flow"><li><span>Try it in the browser, including the error case (what if the save fails?).</span></li><li><span>Run the tests for what you changed.</span></li><li><span>Run the same checks CI will run.</span></li></ol>
<pre><code>bun run ng test web --watch=false                          # frontend tests
bun run vp run --ignore-depends-on --filter ./libs/&lt;lib&gt; test     # a backend library
bun run lint && bun run fmt:check && just typecheck</code></pre>` },

{ id: 'commit', t: 'Step 4 · Commit and Push',
  b: `<pre><code>git add path/to/changed/files
git commit -m "[APP-1234] fix(web): keep filter when paging"
git push -u origin bugfix/APP-1234-short-description</code></pre>
<p>The git hooks run automatically. If they fail, read the message, fix, and commit again. Never bypass them with <code>--no-verify</code>.</p>` },

{ id: 'pr', t: 'Step 5 · Pull Request and Review',
  b: `<ol class="flow"><li><span>Open a pull request on Bitbucket from your branch into <code>main</code>.</span></li><li><span>Describe what changed, why, and how you tested it. Add before/after screenshots for screens.</span></li><li><span>The <code>pr-checks</code> pipeline runs. Wait for green.</span></li><li><span>Reviewers comment. Reply to every comment; push fixes as new commits.</span></li><li><span>Don't touch <code>apps/e2e-tests</code> in a product PR; tell QA if their tests need updating.</span></li></ol>` },

{ id: 'release', t: 'Step 6 · Merge, Deploy, Verify',
  b: `<ol class="flow"><li><span>After approval, the PR is merged into <code>main</code>.</span></li><li><span>Jenkins builds images and deploys to the dev environment.</span></li><li><span>The ticket moves to "Ready For QA".</span></li><li><span>Open dev yourself and check your change works there.</span></li><li><span>If QA finds a problem, fix it on a new branch with the same ticket key.</span></li></ol>` }
]}
]}]);
