# Imaginarium PM

Project tracker for the **Imaginarium Town** — production map development.

**Live:** [https://imaginebc.github.io/ImaginariumPM/](https://imaginebc.github.io/ImaginariumPM/)

## Features

- **Kanban Board** — 4-column view (Backlog / In Progress / Review / Done)
- **List View** — Sortable table with all task details
- **Full CRUD** — Create, edit, and delete tasks in the browser
- **Filters** — By status, assignee, priority, phase, and free-text search
- **Export / Import** — Download data as JSON, import to restore or sync
- **Responsive** — Works on desktop, tablet, and mobile
- **No backend** — Pure HTML/CSS/JS, runs entirely on GitHub Pages

## How It Works

Task data lives in `data/tasks.json`. On first load, the app copies it to localStorage for in-browser editing. To persist changes back to the repo:

1. Make your edits in the app
2. Click **Export** in the footer
3. Replace `data/tasks.json` with the exported file
4. Commit and push

## Team

| Name | Role |
|------|------|
| Dean | Map Developer |
| Osiris | Project Lead / UX |
| Erik | Product Owner |

## Tech

Zero dependencies. Pure HTML, CSS, and vanilla JavaScript. Hosted on GitHub Pages.
