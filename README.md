# Target Quest — BB Member Hub

A responsive, gamified frontend prototype for one Boys' Brigade company.

## Run locally

Open `index.html` in a modern browser. No package installation or build step is required.

## Project files

- `index.html` — page structure and accessible navigation.
- `styles.css` — responsive desktop and mobile styling.
- `app.js` — mission, quiz, XP, achievement, and local progress interactions.

## Included interactions

- Responsive desktop/mobile layout and collapsible mobile navigation.
- Dashboard with practice XP, mission count, achievement count, and progress ring.
- Five editable sample missions; submissions update the dashboard and progress page.
- Three-question practice quiz with answer feedback and saved best score.
- Achievement unlocks based on demo activity.
- Demo progress saved in browser `localStorage`.
- Reset button to clear local demo progress.

## Important prototype notes

- Mission names, descriptions, XP values, and quiz content are illustrative placeholders, not official Target Award requirements.
- A mission marked "Sent for review" is only a local demo state. It is not sent to an officer or stored on a server.
- Practice XP and achievements are motivational game mechanics, not official BB credits or award confirmation.
- Before real deployment, replace sample content with the current approved company syllabus, add secure authentication and role-based officer review, decide how to handle member data, and use a backend with appropriate access controls.
- Google Fonts are loaded from Google Fonts when internet access is available; the site falls back to system fonts if unavailable.

## Deploy

The project can be hosted as a static site using GitHub Pages. In the repository settings, enable Pages and select the `main` branch with the `/(root)` folder as the source.
