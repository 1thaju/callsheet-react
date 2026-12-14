# Call sheet

A small call sheet app: enter a shoot day, add scenes and cast, and share a time-ordered sheet that opens on any phone. No sign-in.

## Run
    npm install
    npm run dev        # local
    npm test           # tests

Open [http://localhost:5173/](http://localhost:5173/) in your browser.

Deploy the folder to Vercel. For the AI paste helper, set `GEMINI_API_KEY` (optional `GEMINI_MODEL`). Without it, a simple rule-based parser is used.

## Decisions
- React with Vite.
- The sheet is saved in localStorage.
- The share link carries the whole sheet in the URL hash, so no database is needed.

## Limits
- A shared link is a snapshot. After an edit, send a new link.
- Anyone with the link can read the names and location.
- Very large sheets make long links.
- One shoot day at a time. Times after midnight sort first.
- "Edit a copy" replaces the sheet saved in that browser.

## How I used AI
Claude generated the first version of the app in plain JavaScript from the assignment brief, then converted it to React at my request.
 I have tested and verified each section and functionalities
 In Future i Would like to add a system of creating scenes from images taken from books/pappers
 and more detailling to each scene,character and everything