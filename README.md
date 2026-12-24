<div align="center">

# 👋 Er Shubham Bhagat — Portfolio

### .NET & AI Agent Developer

A fast, data-driven personal portfolio built with plain HTML, CSS and JavaScript — no framework, no bundler, no build step. Every section on the page is rendered in the browser from JSON content files, and the repository ships with its own search, theme studio, data manager and JSON editor.

[![Live Site](https://img.shields.io/badge/Live_Site-ershubhambhagat.github.io-2ea44f?style=for-the-badge&logo=githubpages&logoColor=white)](https://ershubhambhagat.github.io) [![GitHub](https://img.shields.io/badge/GitHub-Ershubhambhagat-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Ershubhambhagat)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript_ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![JSON](https://img.shields.io/badge/JSON_Content-000000?style=flat-square&logo=json&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=flat-square&logo=githubpages&logoColor=white) ![No Build Step](https://img.shields.io/badge/Build_Step-None-2ea44f?style=flat-square)

**🌐 Live:** [ershubhambhagat.github.io](https://ershubhambhagat.github.io) · **💻 Source:** [github.com/Ershubhambhagat/ErShubhamBhagat.github.io](https://github.com/Ershubhambhagat/ErShubhamBhagat.github.io)

</div>
---

## ✨ Highlights

| | |
|---|---|
| 🧩 **11 rendered sections** | Profile, skills, experience, projects, certificates, education, learning journey, career timeline, GitHub importer, bookmarks and contact — all rendered from data |
| 🗂️ **Content as JSON** | 11 datasets in [`data/`](data/) hold all content; each file documents its own schema in a `_guide` block |
| 🔍 **Global search** | Press `Ctrl + K` (or `Cmd + K`) to search across the whole portfolio |
| 🎨 **Theme Studio** | 4 built-in themes plus a full token editor with live preview, contrast readout and import/export |
| 🛠️ **Built-in tools** | Data Manager, GitHub Importer, a standalone JSON Editor Studio and a Component Lab |
| ⚡ **Zero build step** | Native ES modules and layered CSS — clone it, serve the folder, and it runs |
| ♿ **Accessible by design** | Skip link, focus-trapped dialogs, keyboard models, live regions and reduced-motion support |
| 🧪 **Tested core** | Unit tests for the search/filter/sort engines, editor modules and more, plus data validators |

## 📑 Table of Contents

- [About This Project](#about-this-project)
- [Architecture](#architecture)
- [Code Flow](#code-flow)
- [Feature Index](#feature-index)
- [Sections](#sections)
- [Features and Tools](#features-and-tools)
- [Core Modules and Components](#core-modules-and-components)
- [Folder Structure](#folder-structure)
- [Data Files Guide](#data-files-guide)
- [Styling and Themes](#styling-and-themes)
- [Configuration](#configuration)
- [Run Locally](#run-locally)
- [Update Content](#update-content)
- [Scripts and Tests](#scripts-and-tests)
- [Deployment](#deployment)
- [SEO, Accessibility and Responsive Design](#seo-accessibility-and-responsive-design)
- [Screenshots](#screenshots)
- [How Do I Change X](#how-do-i-change-x)
- [Tech Stack](#tech-stack)
---

## About This Project

This repository contains the complete source of my personal portfolio website. It presents my profile as a .NET and AI Agent Developer — skills, professional experience, projects, certificates, education, learning journey and a career timeline — together with curated bookmarks and contact options.

The design follows a simple, industry-style pattern: a **static HTML shell + JSON content + vanilla JavaScript renderers**. Think of it as a headless-CMS front end where the "CMS" is a set of JSON files in this repository, edited either by hand or with the editors included in the repo. That keeps hosting free on GitHub Pages, makes every content change a reviewable Git diff, and keeps the whole site understandable file by file.

<details>
<summary>📊 <b>Project at a glance</b></summary>

<br>

| Item | Detail |
|---|---|
| Type | Static single-page portfolio |
| Entry point | [`index.html`](index.html) |
| Bootstrap | [`js/app.js`](js/app.js) — the only script the page loads |
| Configuration | [`js/config.js`](js/config.js) — one frozen `APP_CONFIG` object |
| Content | 11 JSON datasets in [`data/`](data/) |
| Sections | 11, rendered in a fixed order from data |
| Cross-section features | Global Search, Theme Studio, Data Manager, SEO |
| Styling | 31 layered stylesheets, design-token driven, dark-first |
| Hosting | GitHub Pages, published through a manual GitHub Actions workflow |
| Dependencies | None — no `package.json`, no framework, no bundler |
</details>

<details>
<summary>🧭 <b>Design principles</b></summary>

<br>

- **Content is data, not markup.** Nothing content-like is hardcoded in HTML;
  sections render whatever the JSON datasets contain.
- **One contract per module.** Every section and feature exports exactly one
  `initialize*(sectionData, appContext)` function.
- **Modules never import each other.** Sections communicate through a shared
  context object and a small event bus.
- **Safe rendering.** The DOM is built with `createElement` and `textContent`;
  links pass through a single allow-list helper.
- **Graceful fallbacks.** Each dataset and module loads independently, so one
  part can show a friendly fallback panel while the rest of the page renders.
- **Everything is switchable.** Feature flags in `js/config.js` turn whole
  features on or off at deploy time, leaving no orphan UI behind.
</details>
---

## Architecture

```mermaid
flowchart TD
    A["index.html shell<br/>header, 11 empty sections, feature mounts"] --> B["js/app.js<br/>bootstrap and init order"]
    B --> C["js/config.js<br/>frozen APP_CONFIG"]
    B --> D["js/core/data-loader.js<br/>fetches the 11 data JSON files"]
    D --> E["appContext<br/>data + config + event bus + storage + toast"]
    E --> F["Navigation, header and footer"]
    E --> G["11 section modules<br/>loaded in order"]
    E --> H["4 feature modules<br/>search, theme, data manager, SEO"]
    G --> I["Core engines<br/>search, filter, sort, collection view"]
    G --> J["Component library<br/>button, card, badge, modal, toast"]
    G --> K["localStorage<br/>portfolio.* keys"]
    H --> K
```

<details>
<summary>🏗️ <b>How the layers fit together</b></summary>

<br>

| Layer | Folder | Responsibility |
|---|---|---|
| Shell | [`index.html`](index.html) | Page skeleton: header, eleven empty `<section>` mounts, feature mount points, modal and toast roots |
| Bootstrap | [`js/app.js`](js/app.js) | Owns initialization order only — no section logic of its own |
| Configuration | [`js/config.js`](js/config.js) | Brand strings, the 11 data paths, section order and feature switches |
| Content | [`data/`](data/) | One JSON dataset per section, each self-documenting through its `_guide` block |
| Core | [`js/core/`](js/core/) | Data loading, storage, navigation, modal manager, search/filter/sort engines, event bus |
| Components | [`js/components/`](js/components/) | Reusable UI building blocks: button, card, badge, filter, search, modal, timeline item, toast |
| Sections | [`js/sections/`](js/sections/) | One renderer per portfolio section |
| Features | [`js/features/`](js/features/) | Cross-section features: global search, theme studio, data manager, SEO |
| Styles | [`css/`](css/) | Layered stylesheets: variables, reset, layout, components, sections |
| Tools | [`tools/`](tools/) | JSON Editor Studio, Component Lab and browser probes |
| Quality gates | [`scripts/`](scripts/), [`tests/`](tests/) | Data validation, module checks, performance budget and unit tests |
</details>
---

## Code Flow

### 🚀 Boot flow — what happens when the page loads

```mermaid
sequenceDiagram
    participant Browser
    participant Shell as index.html
    participant App as js/app.js
    participant Loader as data-loader.js
    participant Sections as Section modules
    participant Features as Feature modules
    Browser->>Shell: Open the page
    Shell->>App: Load the single ES module script
    App->>Loader: Fetch all 11 JSON datasets
    Loader-->>App: Data map with per-dataset results
    App->>App: Build the shared appContext
    App->>Sections: Initialize navigation, then 11 sections in order
    Sections-->>Browser: Rendered sections
    App->>Features: Initialize search, theme, data manager, SEO
    Features-->>Browser: Tools dock and metadata ready
```

<details>
<summary>🔢 <b>Boot sequence, step by step</b></summary>

<br>

1. The browser parses [`index.html`](index.html): stylesheets first, then one
   deferred ES-module script, [`js/app.js`](js/app.js). No inline scripts.
2. `app.js` reads the frozen `APP_CONFIG` from [`js/config.js`](js/config.js)
   for data paths, section order and feature switches.
3. [`js/core/data-loader.js`](js/core/data-loader.js) fetches all 11 datasets
   from `data/` concurrently, with typed results per dataset and an in-memory cache so each file is fetched once per page load.
4. Storage availability is probed, the modal manager and toast service start,
   and a frozen `appContext` — `{ data, config, bus, storage, toast }` — is built and shared with every module.
5. Navigation renders first, from [`data/navigation.json`](data/navigation.json):
   brand, links, mobile menu, header actions and footer.
6. The 11 section modules are loaded with dynamic `import()` and initialized
   sequentially in the pinned order: profile → skills → experience → projects → certificates → education → learning journey → career timeline → GitHub importer → bookmarks → contact.
7. The 4 feature modules initialize last, so search can index content that
   already exists: Global Search, Theme Studio, Data Manager and SEO.
8. A "ready" event is emitted on the event bus and the page is fully
   interactive.

Each module is isolated: if one section cannot load, only that section shows a fallback panel and the rest of the portfolio renders normally.
</details>

<details>
<summary>🔄 <b>Data flow — from JSON file to screen</b></summary>

<br>

```mermaid
flowchart LR
    A["data/*.json<br/>content datasets"] --> B["data-loader.js<br/>fetch and cache"]
    B --> C["appContext.data<br/>shared data map"]
    C --> D["Section initializer<br/>receives its dataset"]
    D --> E["section-kit.js<br/>heading and shared helpers"]
    D --> F["collection-view.js<br/>filter, search, sort, page"]
    F --> G["Components<br/>cards, badges, buttons"]
    G --> H["DOM<br/>what the visitor sees"]
```

- Paths are relative (`./data/*.json`), so the site works unchanged on a
  GitHub Pages user site.
- Six collection-style sections share one pipeline — records → filter →
  search → sort → page — that never mutates the source data and announces the result count to assistive technology.
- The career timeline resolves each event against the dataset that owns the
  record, using stable record ids such as `project-001`.
</details>

<details>
<summary>🖱️ <b>Interaction flow — search, filter, sort and dialogs</b></summary>

<br>

1. A visitor types in a section search box or picks a filter chip.
2. The section hands its records to the shared engines:
   [`search-engine.js`](js/core/search-engine.js) matches tokens, [`filter-engine.js`](js/core/filter-engine.js) applies category/range filters, and [`sort-engine.js`](js/core/sort-engine.js) orders the result.
3. [`collection-view.js`](js/core/collection-view.js) pages the result and
   re-renders only that section's list.
4. Opening a project, certificate or education record uses the single native
   `<dialog>` controller in [`modal-manager.js`](js/core/modal-manager.js) — focus is trapped inside, `Escape` closes, and focus returns to the card.
5. Small confirmations ("copied", "saved") appear through the toast service.
6. Visitor preferences — theme, bookmark favourites, recent searches — are
   saved through [`storage-manager.js`](js/core/storage-manager.js) into namespaced `portfolio.*` localStorage keys.
</details>

<details>
<summary>✏️ <b>Content-update flow — how new content reaches the site</b></summary>

<br>

```mermaid
flowchart LR
    A["Edit content<br/>JSON Editor Studio or by hand"] --> B["Review the diff"]
    B --> C["Validate<br/>node scripts/validate-data.mjs"]
    C --> D["Commit and push"]
    D --> E["Run the deploy workflow<br/>from the Actions tab"]
    E --> F["GitHub Pages<br/>updated site live"]
```

Publishing is a deliberate, manual step: pushing code never changes the live site by itself. See [Update Content](#update-content) and [Deployment](#deployment) for the full walkthrough.
</details>
---

## Feature Index

| # | Section / feature | What it does | Data source |
|---|---|---|---|
| 1 | 👤 Profile | Hero with name, role, availability, facts, social links and calls to action | `data/profile.json` |
| 2 | 🧠 Skills | Searchable, filterable skill groups with proficiency bars | `data/skills.json` |
| 3 | 💼 Experience | Professional roles with computed durations | `data/experience.json` |
| 4 | 🚀 Projects | Project gallery with filters, paging, detail dialogs and deep links | `data/projects.json` |
| 5 | 🏅 Certificates | Certificates with verification actions and validity labels | `data/certificates.json` |
| 6 | 🎓 Education | Academic background cards with detail dialogs | `data/education.json` |
| 7 | 🌱 Learning Journey | Learning goals with progress bars and layouts | `data/learning-journey.json` |
| 8 | 🛤️ Career Timeline | Work, study and projects on one cross-linked timeline | `data/career-timeline.json` |
| 9 | 🐙 GitHub Importer | Turn public GitHub repositories into project records | GitHub API |
| 10 | 🔖 Bookmarks | Curated links with favourites and import/export | `data/bookmarks.json` |
| 11 | ✉️ Contact | Email, phone, WhatsApp, location and social contact cards | `data/profile.json` |
| 🔍 | Global Search | `Ctrl + K` search across every dataset | All datasets |
| 🎨 | Theme Studio | Theme presets and a full design-token editor | `data/theme-presets.json` |
| 🗃️ | Data Manager | Download, back up, import and review every dataset | All datasets |
| 🧰 | JSON Editor Studio | Standalone form-based editor for all content files | `tools/json-editor/` |
| 🧪 | Component Lab | Every shared component in every documented state | `tools/component-lab/` |
---

## Sections

Every section below is a self-contained module in [`js/sections/`](js/sections/) that receives its dataset plus the shared `appContext`, builds its heading from the dataset's `section` config, and renders with the shared components. Open a dropdown to see what it does, how it flows, and which files power it.

<details>
<summary>👤 <b>1. Profile — the hero section</b></summary>

<br>

**What it does:** Introduces Er Shubham Bhagat with the page's main heading, tagline, role, an availability indicator, a facts panel, an About block, social links and call-to-action buttons. A resume button and contact actions appear when they are enabled in the data.

**Flow:**

1. Reads the profile record and social links from the dataset.
2. Renders the identity block with an initials monogram.
3. Shows only the actions and facts that are enabled and present in the data —
   empty fields are simply omitted.
4. Social and call-to-action links pass through the shared safe-link helper.

| | |
|---|---|
| Module | [`js/sections/profile.js`](js/sections/profile.js) |
| Data | [`data/profile.json`](data/profile.json) |
| Styles | [`css/sections/profile.css`](css/sections/profile.css) |
</details>

<details>
<summary>🧠 <b>2. Skills &amp; Technologies</b></summary>

<br>

**What it does:** Presents skills grouped by category, with a search box that offers suggestions, category filters and sorting. Skills with a numeric proficiency show a progress bar; name-only skills render as clean tags.

**Flow:**

1. Groups enabled skills by their category from the dataset.
2. Search, filter and sort controls re-render the groups through the shared
   engines.
3. Icons are lightweight glyphs and initial tiles — no external logo files
   are fetched.

| | |
|---|---|
| Module | [`js/sections/skills.js`](js/sections/skills.js) |
| Data | [`data/skills.json`](data/skills.json) |
| Styles | [`css/sections/skills.css`](css/sections/skills.css) |
</details>

<details>
<summary>💼 <b>3. Experience</b></summary>

<br>

**What it does:** Shows professional experience as timeline cards — role, organisation, period, highlights and technologies — with search, type and arrangement filters, and sorting.

**Flow:**

1. Renders each role from the dataset; the current role is labelled
   "Present" and durations are computed from the dates.
2. Filters and search run through the shared collection pipeline.
3. A related-project action deep-links straight to that project card.

| | |
|---|---|
| Module | [`js/sections/experience.js`](js/sections/experience.js) |
| Data | [`data/experience.json`](data/experience.json) |
| Styles | [`css/sections/experience.css`](css/sections/experience.css) |
</details>

<details>
<summary>🚀 <b>4. Projects</b></summary>

<br>

**What it does:** A project gallery with search, category, technology and year-range filters, sorting, paging and a rich detail dialog. Each project can be deep-linked — for example `#project-001` opens that project's dialog directly.

**Flow:**

1. Cards render from the dataset in curated order, with status, category and
   technology badges.
2. Search and filters narrow the grid; the year-range bounds are derived from
   the data itself.
3. Opening a card shows the detail dialog: description, gallery, technologies,
   live demo / source / documentation actions, and related skills and projects resolved by record id.
4. Closing the dialog clears the deep-link hash and returns focus to the card.

| | |
|---|---|
| Module | [`js/sections/projects.js`](js/sections/projects.js) |
| Data | [`data/projects.json`](data/projects.json) |
| Styles | [`css/sections/projects.css`](css/sections/projects.css) |
</details>

<details>
<summary>🏅 <b>5. Certificates</b></summary>

<br>

**What it does:** Lists certificates with issuer, dates and categories, plus search, filters and sorting. Each certificate can offer a verification action and a copyable credential id.

**Flow:**

1. Cards render from the dataset with category badges.
2. Validity is derived from the dates and shown as text — valid, expiring
   soon, or expired — never by colour alone.
3. The detail dialog shows the full record, a verify button when a credential
   URL is present, and a copy button for the credential id.

| | |
|---|---|
| Module | [`js/sections/certificates.js`](js/sections/certificates.js) |
| Data | [`data/certificates.json`](data/certificates.json) |
| Styles | [`css/sections/certificates.css`](css/sections/certificates.css) |
</details>

<details>
<summary>🎓 <b>6. Education</b></summary>

<br>

**What it does:** Presents academic background as cards with a detail dialog. Optional fields — institution, field of study, dates, grade, description — are shown when present and omitted gracefully when they are not.

**Flow:**

1. Cards render from the dataset in record order.
2. Opening a card shows every populated field in the detail dialog.

| | |
|---|---|
| Module | [`js/sections/education.js`](js/sections/education.js) |
| Data | [`data/education.json`](data/education.json) |
| Styles | [`css/sections/education.css`](css/sections/education.css) |
</details>

<details>
<summary>🌱 <b>7. Learning Journey</b></summary>

<br>

**What it does:** Tracks what is being studied and what has been finished, with a "currently learning" highlight, category filters, progress bars and goal/source links. The layout — grid, list or timeline — is chosen in the dataset's section config.

**Flow:**

1. In-progress learning is highlighted first, followed by the full list.
2. Progress renders as a real progress bar with an accessible label.
3. Filters and search run through the shared collection pipeline.

| | |
|---|---|
| Module | [`js/sections/learning-journey.js`](js/sections/learning-journey.js) |
| Data | [`data/learning-journey.json`](data/learning-journey.json) |
| Styles | [`css/sections/learning-journey.css`](css/sections/learning-journey.css) |
</details>

<details>
<summary>🛤️ <b>8. Career Timeline — my journey</b></summary>

<br>

**What it does:** Brings work, study and projects together on one timeline. Each event references a record in another dataset by its stable id, so titles stay in sync with the section that owns them, and selecting an event takes the visitor to that section.

**Flow:**

1. Events are read from the timeline dataset and resolved against all other
   datasets by `referenceId`.
2. Search, event-type and featured filters narrow the timeline.
3. Each event links back to its owning section for the full record.

| | |
|---|---|
| Module | [`js/sections/career-timeline.js`](js/sections/career-timeline.js) |
| Data | [`data/career-timeline.json`](data/career-timeline.json) |
| Styles | [`css/sections/career-timeline.css`](css/sections/career-timeline.css) |
</details>

<details>
<summary>🐙 <b>9. GitHub Importer — repositories to project records</b></summary>

<br>

**What it does:** Converts public GitHub repositories into ready-to-review project records for the Projects section. It is a content-authoring helper built into the page.

**Flow:**

```mermaid
flowchart LR
    A["Enter a GitHub username"] --> B["Fetch public repositories<br/>GitHub API, on button press"]
    B --> C["Select repositories"]
    C --> D["Review and edit<br/>generated records"]
    D --> E["Download projects.json"]
    E --> F["Validate, commit, deploy"]
```

1. Nothing is fetched until the button is pressed; the request goes to the
   public GitHub API without any token.
2. Results are cached in the browser and can be refreshed on demand.
3. Selected repositories are converted to project records, checked against
   existing projects to flag duplicates, and downloaded as JSON for review before committing.

| | |
|---|---|
| Module | [`js/sections/github-importer.js`](js/sections/github-importer.js) |
| Data | Live from the GitHub API; output is a downloadable `projects.json` |
| Styles | [`css/sections/github-importer.css`](css/sections/github-importer.css) |
| Switch | `features.githubImporter` in [`js/config.js`](js/config.js) |
</details>

<details>
<summary>🔖 <b>10. Bookmarks — site &amp; tools</b></summary>

<br>

**What it does:** A curated collection of useful links with categories, search, sorting and favourites that persist in the visitor's browser. The collection can be exported and imported as JSON, and a draft mode (`?owner=1`) supports preparing new bookmarks before publishing them.

**Flow:**

1. Bookmarks render from the dataset, grouped and searchable.
2. Favourites are stored locally through the storage manager.
3. Export downloads the current collection; import validates and previews a
   file before applying it to the session.
4. Drafts prepared in owner mode overlay the published data locally, and
   export is the path to publish them into `data/bookmarks.json`.

| | |
|---|---|
| Module | [`js/sections/bookmarks.js`](js/sections/bookmarks.js) |
| Data | [`data/bookmarks.json`](data/bookmarks.json) |
| Styles | [`css/sections/bookmarks.css`](css/sections/bookmarks.css) |
| Switch | `features.bookmarks` in [`js/config.js`](js/config.js) |
</details>

<details>
<summary>✉️ <b>11. Contact</b></summary>

<br>

**What it does:** Contact cards for email, phone, WhatsApp, location, availability and social profiles — each shown only when present in the data. Email offers both a mailto action and a copy button.

**Flow:**

1. Contact details are read from the profile dataset.
2. WhatsApp links are built from the configured number; social links come
   from the same profile record as the hero section.
3. An optional contact form can be enabled in the data, either as an email
   draft flow or through a configured external form provider — delivery policy is handled by [`js/core/contact-provider.js`](js/core/contact-provider.js).

| | |
|---|---|
| Module | [`js/sections/contact.js`](js/sections/contact.js) |
| Data | [`data/profile.json`](data/profile.json) |
| Styles | [`css/sections/contact.css`](css/sections/contact.css) |
</details>
---

## Features and Tools

Beyond the eleven sections, the repository includes cross-section features and standalone tools. A small tools dock on the page offers **Search**, **Theme** and **Data** at all times, and each feature can be switched on or off in [`js/config.js`](js/config.js).

<details>
<summary>🔍 <b>Global Search — Ctrl + K across the whole portfolio</b></summary>

<br>

**What it does:** A keyboard-first search dialog that indexes skills, experience, projects, certificates, education, learning and bookmarks, with grouped, highlighted results and recent searches.

**Flow:**

```mermaid
flowchart LR
    A["Ctrl + K or Search button"] --> B["Search dialog opens"]
    B --> C["Type a query"]
    C --> D["Ranked, grouped results<br/>with highlights"]
    D --> E["Select a result"]
    E --> F["Scroll to the section<br/>and focus its heading"]
```

- Title matches rank above body matches; results are grouped by section.
- Full listbox keyboard model with arrow keys and `aria-activedescendant`.
- Highlighting is built from text nodes, keeping rendering safe by
  construction.
- Recent queries (up to five) are remembered in localStorage.

| | |
|---|---|
| Module | [`js/features/global-search.js`](js/features/global-search.js) |
| Engine | [`js/core/search-engine.js`](js/core/search-engine.js) |
| Styles | [`css/sections/global-search.css`](css/sections/global-search.css) |
| Switch | `features.globalSearch` in [`js/config.js`](js/config.js) |
</details>

<details>
<summary>🎨 <b>Theme Studio — presets and a design-token editor</b></summary>

<br>

**What it does:** Lets visitors switch between four built-in themes — Dark, Light, Midnight and Warm Paper — and fine-tune the design with per-token colour pickers, font stacks and layout controls, with a live contrast readout, device previews, undo/redo and theme import/export as JSON.

**Flow:**

1. Presets load from [`data/theme-presets.json`](data/theme-presets.json) and
   apply as CSS custom properties on `:root`.
2. Token names are allow-listed and colour values validated before anything
   is applied, so an imported theme stays within the design system.
3. The chosen theme persists in localStorage and is restored on the next
   visit.

| | |
|---|---|
| Module | [`js/features/theme-studio.js`](js/features/theme-studio.js) |
| Data | [`data/theme-presets.json`](data/theme-presets.json) |
| Styles | [`css/sections/theme-studio.css`](css/sections/theme-studio.css) |
| Switch | `features.themeStudio` in [`js/config.js`](js/config.js) |
</details>

<details>
<summary>🗃️ <b>Data Manager — download, back up and import content</b></summary>

<br>

**What it does:** An in-page manager for all eleven datasets: see record counts, download a single dataset, download a full backup envelope, or import a dataset file with validation and a diff preview before merging or replacing.

**Flow:**

```mermaid
flowchart LR
    A["Open Data from the tools dock"] --> B["Pick a dataset"]
    B --> C["Download or import a file"]
    C --> D["Validation and diff preview"]
    D --> E["Merge or replace"]
    E --> F["Download the result"]
    F --> G["Commit it to data/ and deploy"]
```

Imports are parsed and validated in the browser — schema version, record ids, date shapes and cross-references — and the result is downloaded for a normal Git commit. The site itself never writes to the repository.

| | |
|---|---|
| Module | [`js/features/json-manager.js`](js/features/json-manager.js) |
| Styles | [`css/sections/json-manager.css`](css/sections/json-manager.css) |
| Switch | `features.jsonManager` in [`js/config.js`](js/config.js) |
</details>

<details>
<summary>🧰 <b>JSON Editor Studio — the standalone content editor</b></summary>

<br>

**What it does:** A full form-based editor for every dataset, served from [`tools/json-editor/`](tools/json-editor/). It is the recommended way to update content: edit records in forms instead of raw JSON, with validation that guides you before saving.

**Highlights:**

- Schema-driven forms for all 11 datasets, with reference pickers for linked
  records (for example, timeline events pointing at projects).
- Diff review before saving, bounded undo/redo history, search/filter/sort,
  and stable automatic id allocation.
- Multi-file "save all" with a per-file result summary.
- Direct save to a local folder through the File System Access API in
  Chromium browsers, with a change check and a timestamped backup; a validated download is the fallback everywhere else.
- Works entirely on your own machine — it never asks for a GitHub token.

**Flow:** run the site locally → open `/tools/json-editor/` → connect the repository folder → edit → review the diff → save → validate → commit.

| | |
|---|---|
| Tool | [`tools/json-editor/`](tools/json-editor/) |
| Guide | [`tools/json-editor/README.md`](tools/json-editor/README.md) |
</details>

<details>
<summary>🧪 <b>Component Lab — the component showcase</b></summary>

<br>

**What it does:** A fixture page at [`tools/component-lab/`](tools/component-lab/) that renders every shared component — buttons, cards, badges, filters, search, modals, timeline items, toasts and more — in each of its documented states. It is the visual reference for the design system and a handy place to check styling changes.

| | |
|---|---|
| Tool | [`tools/component-lab/`](tools/component-lab/) |
</details>

<details>
<summary>🛰️ <b>Browser probes — rendered-page checks</b></summary>

<br>

**What it does:** Five Chrome DevTools Protocol scripts in [`tools/probes/`](tools/probes/) that load the locally served site and report on the rendered DOM for components, navigation, theme, the editor and projects — a quick way to confirm the page behaves as expected after a change. Each probe prints a JSON report.

| | |
|---|---|
| Tools | [`tools/probes/`](tools/probes/) |
| Guide | [`tools/probes/README.md`](tools/probes/README.md) |
</details>

<details>
<summary>🐍 <b>FetchData.py — offline project-data helper</b></summary>

<br>

**What it does:** An offline Python helper in [`data/Python/FetchData.py`](data/Python/FetchData.py) that collects a GitHub user's public repositories, READMEs, languages and commit dates, and generates project records that can be reviewed and adapted into [`data/projects.json`](data/projects.json). Set the username at the top of the file before running it; an optional token can be supplied through an environment variable.
</details>

<details>
<summary>🔎 <b>SEO feature — metadata from profile data</b></summary>

<br>

**What it does:** Keeps the document title, meta description, canonical URL, Open Graph and Twitter cards, and a Person structured-data (JSON-LD) block in sync with the profile dataset, so updating the profile updates how the site presents itself to search engines and link previews. The static shell also carries sensible default metadata for crawlers that do not run JavaScript.

| | |
|---|---|
| Module | [`js/features/seo.js`](js/features/seo.js) |
| Switch | `features.seo` in [`js/config.js`](js/config.js) |
</details>
---

## Core Modules and Components

<details>
<summary>⚙️ <b>Core modules — the engine room (js/core/)</b></summary>

<br>

| Module | Responsibility |
|---|---|
| [`navigation.js`](js/core/navigation.js) | Header brand and links from navigation data, mobile menu, active-section tracking, hash landing, header actions and footer |
| [`section-kit.js`](js/core/section-kit.js) | Shared section vocabulary: heading builder, safe element builder, icons, date formatting, tools dock, clipboard |
| [`collection-view.js`](js/core/collection-view.js) | The shared search/filter/sort/paging pipeline used by collection sections |
| [`modal-manager.js`](js/core/modal-manager.js) | Single native `<dialog>` controller: focus trap, Escape/backdrop close, scroll lock, focus restoration |
| [`data-loader.js`](js/core/data-loader.js) | Fetches and caches the eleven datasets with typed per-dataset results |
| [`storage-manager.js`](js/core/storage-manager.js) | The one gateway to localStorage, with namespaced `portfolio.*` keys |
| [`search-engine.js`](js/core/search-engine.js) | Case- and accent-insensitive token matching over record values |
| [`filter-engine.js`](js/core/filter-engine.js) | Equality, array, predicate and range filters that never mutate input |
| [`sort-engine.js`](js/core/sort-engine.js) | Newest, oldest and alphabetical ordering |
| [`event-bus.js`](js/core/event-bus.js) | Small publish/subscribe bus for cross-module communication |
| [`error-handler.js`](js/core/error-handler.js) | Friendly fallback panels at page and section level |
| [`bookmark-drafts.js`](js/core/bookmark-drafts.js) | Draft overlay, URL normalisation and duplicate checks for bookmarks |
| [`contact-provider.js`](js/core/contact-provider.js) | Contact delivery policy: email-draft flow or a configured external provider |
</details>

<details>
<summary>🧱 <b>Component library — reusable UI (js/components/)</b></summary>

<br>

| Component | What it provides |
|---|---|
| [`button.js`](js/components/button.js) | Buttons and links, including the shared safe-link allow-list |
| [`card.js`](js/components/card.js) | Card shell with stretched title link and loading skeleton |
| [`badge.js`](js/components/badge.js) | Status, category and technology badges |
| [`filter.js`](js/components/filter.js) | Radio, checkbox, select and range filter groups with active chips |
| [`search.js`](js/components/search.js) | Search combobox with suggestions and full keyboard model |
| [`modal.js`](js/components/modal.js) | Detail, confirmation and image-preview dialogs |
| [`timeline-item.js`](js/components/timeline-item.js) | Vertical, horizontal, compact and grouped timeline entries |
| [`toast.js`](js/components/toast.js) | Toast notifications with a single polite live region |

Every component is built with `createElement` and `textContent`, and none of them fetch data or touch storage — sections own the data, components own the presentation. See them all live in the [Component Lab](tools/component-lab/).
</details>
---

## Folder Structure

<details>
<summary>🗂️ <b>Full repository tree</b></summary>

<br>

```text
.
├── index.html                  # Page shell: header, 11 sections, feature mounts
├── 404.html                    # Friendly not-found page
├── README.md                   # This file
├── sitemap.xml                 # Search-engine sitemap
├── robots.txt                  # Crawler guidance
├── site.webmanifest            # Web app manifest
├── favicon.svg                 # Site icon
├── START_LOCAL_TEST.bat        # Windows one-click local server
├── autoOpen.bat                # Opens the project in VS Code
│
├── .github/workflows/
│   ├── deploy.yml              # Manual "Deploy to GitHub Pages" workflow
│   └── verify.yml              # Manual verification workflow
│
├── css/                        # 31 layered stylesheets
│   ├── variables.css           # Design tokens (single source of truth)
│   ├── reset.css               # Base reset
│   ├── main.css                # Shared primitives and utilities
│   ├── responsive.css          # Breakpoint token steps
│   ├── animations.css          # Motion, with reduced-motion support
│   ├── layout/                 # header, footer, navigation
│   ├── components/             # badges, buttons, cards, filters, modals,
│   │                           # search, timeline, toast, tooltips
│   └── sections/               # One stylesheet per section/feature
│
├── data/                       # All content, as JSON
│   ├── profile.json            # Identity, socials, contact, resume settings
│   ├── navigation.json         # Nav labels, targets, header/footer config
│   ├── skills.json             # Skill categories and skills
│   ├── experience.json         # Professional experience
│   ├── projects.json           # Projects and categories
│   ├── certificates.json       # Certificates and categories
│   ├── education.json          # Education records
│   ├── learning-journey.json   # Learning activities
│   ├── career-timeline.json    # Cross-section timeline events
│   ├── bookmarks.json          # Curated bookmarks
│   ├── theme-presets.json      # Theme Studio palettes
│   └── Python/FetchData.py     # Offline project-data helper
│
├── js/
│   ├── app.js                  # Bootstrap and initialization order
│   ├── config.js               # Frozen APP_CONFIG: paths, order, switches
│   ├── core/                   # 13 engine modules (data, storage, nav, …)
│   ├── components/             # 8 reusable UI components
│   ├── sections/               # 11 section renderers
│   └── features/               # global-search, theme-studio,
│                               # json-manager, seo
│
├── resume/
│   └── Er-Shubham-Resume.pdf    # Resume PDF
│
├── scripts/                    # Node checks and the local launcher
│   ├── validate-data.mjs       # Dataset schema and cross-reference checks
│   ├── check-modules.mjs       # Section/feature module contract checks
│   ├── check-budget.mjs        # First-load performance budget
│   ├── check-doc-links.mjs     # Documentation link check
│   └── start-local.py          # Local static server launcher
│
├── tests/
│   ├── run.mjs                 # Test runner
│   └── cases/                  # 14 unit-test files for engines and editor
│
├── tools/
│   ├── json-editor/            # JSON Editor Studio (standalone editor)
│   ├── component-lab/          # Component showcase page
│   └── probes/                 # Browser probes for rendered-page checks
│
└── reports/                    # Project reports and notes
```
</details>
---

## Data Files Guide

All content lives in [`data/`](data/). Every dataset carries a `_guide` block that documents its own schema in plain language, a `schemaVersion`, and — for section datasets — a `section` config with the title, subtitle and which controls to show. Records use stable prefixed ids (`project-001`, `skill-…`, `exp-…`) and an `enabled` flag, so content can be hidden without deleting it.

<details>
<summary>👤 <b>data/profile.json — identity, socials and contact</b></summary>

<br>

Controls the hero section, the contact section and the SEO metadata: name, role, tagline, biography, availability, facts, social links, email/phone/ location, resume settings and contact-form settings. This is the first file to edit when your title, summary or links change.
</details>

<details>
<summary>🧭 <b>data/navigation.json — menu, header and footer</b></summary>

<br>

Controls the navigation labels and their section targets, the brand block, header actions (such as the resume button) and footer content. Targets must match the eleven section ids.
</details>

<details>
<summary>🧠 <b>data/skills.json — skills and categories</b></summary>

<br>

Skill categories plus individual skills with optional numeric proficiency (0–100) for the progress bar. Set `enabled` to show or hide a skill.
</details>

<details>
<summary>💼 <b>data/experience.json — professional experience</b></summary>

<br>

Roles with organisation, period, highlights and technologies. Mark the current role so it is labelled "Present"; durations are computed for you.
</details>

<details>
<summary>🚀 <b>data/projects.json — projects and categories</b></summary>

<br>

Project records with description, technologies, status, dates, cover image, gallery, related skills/projects and links. Use the link shape from the file's `_guide` — `liveDemo`, `sourceCode` and `documentation` — so the action buttons render on each card and in the detail dialog.
</details>

<details>
<summary>🏅 <b>data/certificates.json — certificates</b></summary>

<br>

Certificate records with issuer, category, start/expiry dates, credential id and verification URL. Validity labels are derived from the dates.
</details>

<details>
<summary>🎓 <b>data/education.json — education</b></summary>

<br>

Education records with degree, institution, field, dates, grade and description. Optional fields can be left empty and are omitted on the page.
</details>

<details>
<summary>🌱 <b>data/learning-journey.json — learning activities</b></summary>

<br>

Learning records with category, status, progress, goals and source links. The section layout (grid, list or timeline) is set in the `section` config.
</details>

<details>
<summary>🛤️ <b>data/career-timeline.json — timeline events</b></summary>

<br>

Timeline events that reference records in other datasets by `referenceId`, with event types for filtering. When a date changes in a source record, update the matching event here as well.
</details>

<details>
<summary>🔖 <b>data/bookmarks.json — curated bookmarks</b></summary>

<br>

Bookmark links with categories and descriptions, shown in the Bookmarks section. They can also be managed from the page itself through import/export and draft mode, then saved back into this file.
</details>

<details>
<summary>🎨 <b>data/theme-presets.json — theme palettes</b></summary>

<br>

The four Theme Studio presets — Dark, Light, Midnight and Warm Paper — as design-token overrides. Token names are allow-listed, so presets stay within the design system.
</details>

<details>
<summary>📝 <b>Editing rules that keep everything consistent</b></summary>

<br>

- Keep `schemaVersion: 1` and follow each file's `_guide` block.
- Keep record ids stable, unique and prefixed (`project-`, `cert-`,
  `skill-`, `exp-`, `edu-`, `journey-`, `event-`, `bookmark-`).
- Prefer `enabled: false` over deleting a record you may want back.
- After editing, run `node scripts/validate-data.mjs` before committing —
  it checks schemas, ids, dates and cross-references for you.
</details>
---

## Styling and Themes

<details>
<summary>🎨 <b>Design-token styling system</b></summary>

<br>

- **Layered stylesheets.** 31 CSS files load in a deliberate order —
  variables → reset → main → responsive → animations → layout → components → sections — so section styles can refine shared components. No bundling or minification is needed.
- **One token source.** [`css/variables.css`](css/variables.css) defines the
  colour, spacing, radius, shadow and motion tokens. The dark palette is the default first paint, and the light palette re-tunes the same token names.
- **Theme choice is explicit.** The visitor's theme is a stored preference,
  applied through Theme Studio presets or custom token edits.
- **System fonts only.** No web-font downloads — the site uses fast, native
  font stacks.
- **Fluid and responsive.** A `clamp()`-based type scale, token-stepping
  breakpoints and component-level media queries keep the layout comfortable from phones to wide screens.
- **Motion with care.** Animations use transform and opacity, scale with an
  intensity token, and respect `prefers-reduced-motion`.
</details>
---

## Configuration

<details>
<summary>⚙️ <b>APP_CONFIG — one place for site settings (js/config.js)</b></summary>

<br>

[`js/config.js`](js/config.js) exports a single frozen `APP_CONFIG` object — the one place a developer edits to change site-wide behaviour:

| Setting | What it controls |
|---|---|
| `name` / `shortName` | Brand name used in the title, labels and structured data |
| `description` | Fallback meta description for SEO |
| `defaultTheme` | Theme applied when a visitor has no stored preference |
| `dataPaths` | The location of each of the 11 JSON datasets |
| `sectionOrder` | The order sections initialize and appear in |
| `features` | On/off switches for optional features (below) |

**Feature switches** — set any of these to `false` and that feature simply does not initialize, leaving no orphan UI:

| Switch | Feature |
|---|---|
| `globalSearch` | Ctrl + K search across the portfolio |
| `themeStudio` | Theme presets and token editor |
| `jsonManager` | In-page Data Manager |
| `seo` | Runtime title, meta and structured data |
| `githubImporter` | GitHub Importer section |
| `bookmarks` | Bookmarks section |
</details>
---

## Run Locally

No installation and no dependencies — any static file server works, because the page fetches its JSON datasets over HTTP.

<details>
<summary>💻 <b>Option 1 — one-click launcher (Windows)</b></summary>

<br>

Double-click [`START_LOCAL_TEST.bat`](START_LOCAL_TEST.bat). It finds Python, starts [`scripts/start-local.py`](scripts/start-local.py), serves the repository on a free local port (5500–5599) and opens the homepage and the JSON Editor in your browser. It only listens on your own machine and never modifies your data files.
</details>

<details>
<summary>🐍 <b>Option 2 — Python static server (any OS)</b></summary>

<br>

```bash
git clone https://github.com/Ershubhambhagat/ErShubhamBhagat.github.io.git
cd ErShubhamBhagat.github.io
python scripts/start-local.py
```

Or use Python's built-in server directly:

```bash
python -m http.server 8123 --bind 127.0.0.1
# then open http://127.0.0.1:8123/
```

Useful local pages once the server is running:

| Page | URL |
|---|---|
| Portfolio | `http://127.0.0.1:8123/` |
| JSON Editor Studio | `http://127.0.0.1:8123/tools/json-editor/` |
| Component Lab | `http://127.0.0.1:8123/tools/component-lab/` |

Opening `index.html` directly as a `file://` URL is not recommended — the app loads its content with `fetch`, which needs an HTTP server.
</details>
---

## Update Content

Content updates are JSON updates. There are two supported routes, and both end the same way: validate, commit, then publish with the deploy workflow.

<details>
<summary>🧰 <b>Route 1 — JSON Editor Studio (recommended)</b></summary>

<br>

1. Run the site locally (see [Run Locally](#run-locally)).
2. Open `/tools/json-editor/` in your browser.
3. Connect the repository folder (Chrome/Edge can save directly; other
   browsers download the updated files).
4. Edit records in the forms, review the diff, and save.
5. Check the change with `git diff data/`, run
   `node scripts/validate-data.mjs`, then commit and push.
6. Publish from the GitHub **Actions** tab (see [Deployment](#deployment)).
</details>

<details>
<summary>✍️ <b>Route 2 — edit the JSON files by hand</b></summary>

<br>

1. Open the dataset in [`data/`](data/) and read its `_guide` block — it
   documents every field.
2. Add or edit records, keeping ids stable and unique.
3. Run `node scripts/validate-data.mjs` and fix anything it reports.
4. Commit, push, and publish with the deploy workflow.
</details>

<details>
<summary>🗃️ <b>Route 3 — Data Manager and GitHub Importer, from the page</b></summary>

<br>

- **Data Manager** (tools dock → **Data**) can download any dataset, back up
  everything at once, and import an updated file with validation and a diff preview. Download the result and commit it into `data/`.
- **GitHub Importer** (its own section) turns public repositories into
  project records; download the generated `projects.json`, review it, and commit it.
- **Bookmarks** can be drafted in the page (`?owner=1`), exported, and saved
  back into `data/bookmarks.json`.

In every case the browser prepares the file and Git publishes it — the site never writes to the repository by itself.
</details>

<details>
<summary>📌 <b>Per-content-type quick guide</b></summary>

<br>

| I want to update… | Edit this file |
|---|---|
| Name, role, summary, socials, contact details | [`data/profile.json`](data/profile.json) |
| Menu labels and header/footer | [`data/navigation.json`](data/navigation.json) |
| Skills | [`data/skills.json`](data/skills.json) |
| Jobs and roles | [`data/experience.json`](data/experience.json) |
| Projects | [`data/projects.json`](data/projects.json) |
| Certificates | [`data/certificates.json`](data/certificates.json) |
| Education | [`data/education.json`](data/education.json) |
| Learning goals and progress | [`data/learning-journey.json`](data/learning-journey.json) |
| Timeline events | [`data/career-timeline.json`](data/career-timeline.json) |
| Bookmarks | [`data/bookmarks.json`](data/bookmarks.json) |
| Theme palettes | [`data/theme-presets.json`](data/theme-presets.json) |
| Resume PDF | Replace [`resume/Er-Shubham-Resume.pdf`](resume/Er-Shubham-Resume.pdf), then enable it in `data/profile.json` and `data/navigation.json` |
| Feature on/off switches | [`js/config.js`](js/config.js) |
</details>
---

## Scripts and Tests

<details>
<summary>✅ <b>Quality gates — run before publishing</b></summary>

<br>

All checks use Node's built-in modules only — there is nothing to install. Run them from the repository root:

```bash
node scripts/validate-data.mjs   # dataset schemas, ids, dates, cross-references
node scripts/check-modules.mjs   # section/feature module contract
node tests/run.mjs               # unit tests for engines and editor modules
node scripts/check-budget.mjs    # first-load request/size budget
```

| Check | What it protects |
|---|---|
| [`scripts/validate-data.mjs`](scripts/validate-data.mjs) | Content quality: schema shape, unique prefixed ids, date formats, timeline references, navigation targets |
| [`scripts/check-modules.mjs`](scripts/check-modules.mjs) | Every section/feature exports its initializer and handles empty data gracefully |
| [`tests/run.mjs`](tests/run.mjs) | Pure-logic unit tests: search/filter/sort engines, bookmark drafts, contact policy, theme controls and the editor's diff/history/query/save modules |
| [`scripts/check-budget.mjs`](scripts/check-budget.mjs) | Keeps the first load lean: request count and JS/CSS/JSON size budgets |
| [`scripts/check-doc-links.mjs`](scripts/check-doc-links.mjs) | Documentation links stay valid |

The same gates run in the **Verify** workflow and again inside the deploy workflow, so published content is always validated content.
</details>
---

## Deployment

<details>
<summary>🚀 <b>Publishing to GitHub Pages</b></summary>

<br>

```mermaid
flowchart LR
    A["Commit and push<br/>content or code changes"] --> B["GitHub Actions tab"]
    B --> C["Run Deploy to GitHub Pages"]
    C --> D["Quality gates<br/>validate, modules, tests, budget"]
    D --> E["Package the site"]
    E --> F["GitHub Pages<br/>live site updated"]
```

Publishing is a deliberate manual step, which keeps the live site stable while work is in progress:

1. Commit and push your changes.
2. Open the repository's **Actions** tab on GitHub.
3. Run the **Deploy to GitHub Pages** workflow
   ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
4. The workflow re-runs the quality gates, packages the site and publishes
   it to GitHub Pages at [ershubhambhagat.github.io](https://ershubhambhagat.github.io).

A separate **Verify** workflow ([`.github/workflows/verify.yml`](.github/workflows/verify.yml)) runs the same gates on demand without publishing.
</details>
---

## SEO, Accessibility and Responsive Design

<details>
<summary>🔎 <b>SEO and sharing</b></summary>

<br>

- Static title, description, canonical URL and Open Graph/Twitter metadata in
  the page shell, kept in sync with the profile data at runtime by the SEO feature, including Person structured data (JSON-LD).
- [`sitemap.xml`](sitemap.xml) and [`robots.txt`](robots.txt) guide crawlers;
  the not-found page is marked `noindex`.
- [`site.webmanifest`](site.webmanifest) and an SVG favicon complete the
  installable-web-app basics.
- No analytics or tracking scripts — the only network calls are the site's
  own JSON files, the public GitHub API when the importer is used, and the links and images referenced by the content.
</details>

<details>
<summary>♿ <b>Accessibility</b></summary>

<br>

- Skip link, semantic landmarks and a clear heading structure.
- Real buttons with truthful expanded/pressed states; a mobile menu that
  closes with `Escape` or an outside click.
- Dialogs trap focus, close with `Escape`, and restore focus afterwards.
- Search and filter controls follow combobox/listbox keyboard patterns.
- Result counts and toast messages are announced through live regions.
- Status is communicated with text, never colour alone.
- Visible focus rings, forced-colours support and reduced-motion respect in
  both CSS and JavaScript scrolling.
</details>

<details>
<summary>📱 <b>Responsive design</b></summary>

<br>

Fluid typography, token-stepping breakpoints and component-level media queries adapt every section from small phones to wide monitors. Navigation collapses into a disclosure menu, grids reflow, and the tools dock compacts on small screens.
</details>
---

## Screenshots

<details>
<summary>🖼️ <b>Screenshot gallery</b></summary>

<br>

Screenshots live in a `screenshots/` folder at the repository root. Drop PNG images there — for example `screenshots/home.png`, `screenshots/projects.png`, `screenshots/theme-studio.png` — and reference them here:

```markdown
![Portfolio home](screenshots/home.png)
```

Suggested captures: the hero section, the projects grid, global search (`Ctrl + K`), Theme Studio, and the JSON Editor Studio.
</details>
---

## How Do I Change X

<details>
<summary>❓ <b>How do I change my name, title or summary?</b></summary>

<br>

Edit [`data/profile.json`](data/profile.json) — or open it in the JSON Editor Studio — then validate, commit and deploy. The hero, contact section and SEO metadata all read from this one file.
</details>

<details>
<summary>❓ <b>How do I add a new project?</b></summary>

<br>

Add a record to [`data/projects.json`](data/projects.json) with a new `project-…` id, or generate records from your repositories with the GitHub Importer section and review the download. Use the `liveDemo`, `sourceCode` and `documentation` link fields from the file's `_guide`. Optionally add a matching event to [`data/career-timeline.json`](data/career-timeline.json).
</details>

<details>
<summary>❓ <b>How do I hide a section or feature?</b></summary>

<br>

For whole features, flip the switch in `features` inside [`js/config.js`](js/config.js) — for example `githubImporter: false` or `jsonManager: false`. For individual records, set `enabled: false` in the dataset. For navigation entries, disable the item in [`data/navigation.json`](data/navigation.json).
</details>

<details>
<summary>❓ <b>How do I change the default theme or colours?</b></summary>

<br>

Visitors pick their own theme in Theme Studio. To change what new visitors see, edit the presets in [`data/theme-presets.json`](data/theme-presets.json) or the base tokens in [`css/variables.css`](css/variables.css), and set `defaultTheme` in [`js/config.js`](js/config.js).
</details>

<details>
<summary>❓ <b>How do I show my resume on the site?</b></summary>

<br>

Place the PDF at [`resume/Er-Shubham-Resume.pdf`](resume/Er-Shubham-Resume.pdf), enable the resume in [`data/profile.json`](data/profile.json), and turn on the header resume action in [`data/navigation.json`](data/navigation.json). Then validate, commit and deploy.
</details>

<details>
<summary>❓ <b>How do I reorder the sections?</b></summary>

<br>

Keep three lists in sync: the `<section>` order in [`index.html`](index.html), `sectionOrder` in [`js/config.js`](js/config.js), and the navigation targets in [`data/navigation.json`](data/navigation.json).
</details>

<details>
<summary>❓ <b>How do I back up all my content?</b></summary>

<br>

Open the Data Manager from the tools dock and download the full backup, or simply copy the [`data/`](data/) folder — all content lives there, and every version is already in Git history.
</details>
---

## Tech Stack

| Area | Technology |
|---|---|
| Markup | HTML5, semantic landmarks, native `<dialog>` |
| Styling | CSS3 custom properties, layered stylesheets, fluid type |
| Behaviour | Vanilla JavaScript, native ES modules, dynamic `import()` |
| Content | JSON datasets with self-documenting schemas |
| Storage | Browser localStorage for visitor preferences |
| Tooling | Node.js built-in modules for validation, tests and budgets |
| Hosting | GitHub Pages via GitHub Actions |
| Extras | Python helper for offline project-data generation |
---

<div align="center">

### Built and maintained by Er Shubham Bhagat

.NET & AI Agent Developer

[🌐 Portfolio](https://ershubhambhagat.github.io) · [💻 GitHub](https://github.com/Ershubhambhagat)

<sub>Plain HTML, CSS and JavaScript — content in JSON, published with GitHub Pages.</sub>

</div>
