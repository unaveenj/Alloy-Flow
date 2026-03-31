# AlloyFlow

**A visual UI for building Grafana Alloy River configurations — no YAML, no hand-editing, just drag, connect, and export.**

![AlloyFlow Pipeline Builder](docs/screenshots/pipeline-with-nodes.png)

---

## What is AlloyFlow?

AlloyFlow is an open-source, browser-based pipeline builder for [Grafana Alloy](https://grafana.com/docs/alloy/latest/). It lets you visually compose Alloy River (`.alloy`) configurations by dragging components onto a canvas, connecting them, and generating valid config — all without writing a single line of River syntax manually.

Designed for DevOps engineers, SREs, and anyone getting started with Grafana Alloy who wants a faster, less error-prone way to build pipelines.

---

## Screenshots

### Main Interface

![Main UI — empty canvas with component palette](docs/screenshots/main-ui.png)

The three-panel layout gives you everything at a glance:
- **Left** — Component palette (Sources, Transforms, Exporters, References)
- **Centre** — Interactive React Flow canvas
- **Right** — Config form for the selected node
- **Bottom** — Live-generated Alloy River config

---

### Building a Pipeline

![Pipeline with nodes added](docs/screenshots/pipeline-with-nodes.png)

Click any component in the left panel (or drag it) to drop it onto the canvas. Connect nodes by dragging between ports. The bottom panel updates the generated `.alloy` config in real time.

---

### Node Configuration

![Node config panel](docs/screenshots/node-config-panel.png)

Click a node to open its config form on the right. Required fields are validated inline. Issues (missing required fields, disconnected nodes) are surfaced per-node so you know exactly what to fix before exporting.

---

## Features

- **Drag-and-drop canvas** — powered by [React Flow](https://reactflow.dev/)
- **12 built-in components** — Prometheus, Loki, OTLP, Kubernetes Discovery, and more
- **Live config generation** — River syntax updates as you build
- **Inline validation** — required fields and connection checks
- **Import / Export** — load existing `.alloy` files or download your config
- **Frontend-only** — no backend, no server, no account needed

---

## Supported Components

| Category    | Components |
|-------------|-----------|
| Sources     | `prometheus.scrape`, `loki.source.file`, `otelcol.receiver.otlp`, `discovery.kubernetes` |
| Transforms  | `loki.process`, `prometheus.relabel`, `otelcol.processor.batch` |
| Exporters   | `loki.write`, `prometheus.remote_write`, `otelcol.exporter.otlp` |
| References  | `remote.kubernetes.secret`, `local.file` |

---

## Running the App

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

### 1. Clone the repository

```bash
git clone https://github.com/unaveenj/Alloy-Flow.git
cd Alloy-Flow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for production

```bash
npm run build
```

The static output is written to `dist/` — deploy it to any static host (Vercel, Netlify, GitHub Pages, etc.).

### 5. Preview the production build locally

```bash
npm run preview
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React + TypeScript | UI framework |
| [React Flow](https://reactflow.dev/) | Graph canvas |
| [Zustand](https://github.com/pmndrs/zustand) | Graph state |
| [Tailwind CSS](https://tailwindcss.com/) | Styling |
| [React Hook Form](https://react-hook-form.com/) | Node config forms |
| Vite | Build tool |

---

## Architecture

```
Component Palette → Canvas (React Flow) → Zustand Graph State
                                                  ↓
                                         Generator Function
                                                  ↓
                                       Alloy River Config (.alloy)
```

---

## Roadmap

- **Phase 1 (current)** — Visual builder MVP with live config generation
- **Phase 2** — Import existing `.alloy` files, community templates
- **Phase 3** — AI-assisted pipeline suggestions, real-time simulation

---

## Contributing

AlloyFlow is designed to be extensible. Node definitions live in `src/` and new components can be added by registering a node definition and a River renderer.

Issues and PRs welcome.
