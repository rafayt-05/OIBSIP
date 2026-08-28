# Daymark To-Do Web App

Daymark is a simple, responsive daily task manager built with HTML5, CSS3, and vanilla JavaScript. It keeps pending and completed tasks separate so it is easy to see what still needs attention and what you have finished.

## Features

- Add new tasks from the task input
- Mark tasks complete or move them back to pending
- Edit task text inline
- Delete tasks permanently
- View pending and completed task counts
- See when tasks were added and completed
- Save tasks in `localStorage` so they remain after refreshing the page
- Friendly empty states for both task lists
- Responsive layout for desktop and mobile screens

## Run Locally

No build tools or dependencies are required.

1. Download or clone this project.
2. Open `web_dev_L2_todo_webapp.html` in a web browser.
3. Add a task to get started.

For the best development experience, open the project folder in VS Code and use a local server extension such as Live Server.

## Project Files

- `web_dev_L2_todo_webapp.html` - Page structure and accessible task-list markup
- `web_dev_L2_todo_webapp.css` - Responsive layout, colors, typography, and animations
- `web_dev_L2_todo_webapp.js` - Task state, rendering, editing, and `localStorage` persistence

## How It Works

Tasks are stored in the browser under the `daymark-tasks` `localStorage` key. Each task contains its text, completion state, creation time, and completion time. The interface re-renders the pending and completed lists whenever a task changes.

Clearing the browser's site data removes the saved tasks.
