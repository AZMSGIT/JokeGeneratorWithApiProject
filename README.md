# Joke Generator with API Integration

A single-page website that loads random two-part jokes (setup and punchline) from a public API. You can refresh the joke, rate it, go back to the previous one, copy it and share it. The design follows the Figma frame "Inspiring quote Facebook post".

**Live site:** https://azmsgit.github.io/JokeGeneratorWithApiProject/
**Repository:** https://github.com/AZMSGIT/JokeGeneratorWithApiProject

## Features
- Random joke loaded from a real API, automatically when the page opens
- Icon buttons: previous joke, refresh, like, dislike, copy, share
- **Refresh**: new request without reloading the page, loading indicator, button locked while loading
- **Like / Dislike**: click to rate, click again to remove the rating (kept while you switch between the current and previous joke)
- **Genres**: filter by All, General, Programming, Dad or Knock-knock (the choice is remembered)
- **Favorites**: a liked joke is added to the favorites list (heart button with a counter); jokes can be removed from the list
- **Hide**: a disliked joke is hidden and never shown again; hidden jokes can be restored from the favorites window
- **Previous joke**: shows the one previous joke, press again to come back
- **Copy**: Clipboard API, shows "Copied!" or an error message
- **Share**: Web Share API, falls back to copying when it is not supported
- Error message with a "Try again" button; if the main API fails, a backup API is used
- Full-screen card, responsive for phone, tablet and desktop

## Technologies
HTML5, CSS3, vanilla JavaScript, Fetch API, Clipboard API, Web Share API. No frameworks. Font: DM Sans (Google Fonts).

## API
| | Endpoint | Fields used |
|---|---|---|
| Main | `GET https://official-joke-api.appspot.com/random_joke` (all genres) or `/jokes/{genre}/random` | `type`, `setup`, `punchline` |
| Backup | `GET https://v2.jokeapi.dev/joke/{category}?type=twopart&safe-mode` (no Knock-knock genre) | `category`, `setup`, `delivery` |

Example response of the main API:
```json
{ "type": "general", "setup": "Why did the chicken cross the road?", "punchline": "To get to the other side!", "id": 123 }
```
Both APIs are free and need no key. Favorites, hidden jokes and the selected genre are stored in the browser (`localStorage`), so there is no server or database.

## How the API integration works
1. `requestJoke()` in `js/script.js` sends an HTTP GET request with `fetch()` to the main API.
2. It checks `response.ok` (fetch does not treat 404/500 as errors by itself) and parses the JSON.
3. If the main API fails, the backup API is called and its fields are converted to the same format (`delivery` becomes `punchline`).
4. `getJoke()` shows the loader, stores the result as `currentJoke` (the old one becomes `previousJoke`) and writes it into the card. If both APIs fail, the error message is shown.

## Project structure
```
index.html                      page markup
css/style.css                   styles (Figma colors and layout)
js/script.js                    API request, genres, favorites, hidden jokes, buttons
assets/                         logo and QR codes
presentation/                   project-presentation.pptx / .pdf
```

## Run locally
Download or clone the repository and open `index.html` in a browser. For the Clipboard API use `http://localhost` (for example `python -m http.server 8000`) or the published HTTPS link.

## Screenshots
_Add screenshots here: `assets/screenshot-desktop.png`, `assets/screenshot-mobile.png`._

## Deployment
Hosted on GitHub Pages (Settings, Pages, deploy from the `main` branch). To update the site: change the code, then `git add .`, `git commit -m "message"`, `git push`.

## Resources
DM Sans font (Google Fonts), icon shapes in the style of Feather Icons (MIT), design reference: Figma Community "Inspiring quote Facebook post".

## Author
Malikov Azimbek, group CSC 25, Ala-Too International University.
