# Joke Generator with API Integration

A single-page website that loads random jokes from a public API. You can refresh the joke, copy it and share it. The visual style follows the Figma frame "Inspiring quote Facebook post".

## Features
- Random joke (setup and punchline) loaded from a real API, automatically on first open
- **Refresh joke**: new request without reloading the page, loading indicator, buttons locked during the request
- **Copy joke**: Clipboard API, shows "Copied!" or a clear error
- **Share joke**: Web Share API, falls back to copying when unsupported
- Error message with a "Try again" button
- Responsive layout for phone, tablet and desktop

## Technologies
HTML5, CSS3, vanilla JavaScript, Fetch API, Clipboard API, Web Share API. No frameworks.

## API
- Endpoint: `GET https://official-joke-api.appspot.com/random_joke`
- Backup endpoint (used if the main API fails): `GET https://v2.jokeapi.dev/joke/Any?type=twopart&safe-mode`
- Example response: `{"type":"general","setup":"...","punchline":"...","id":123}`

## Project structure
```
index.html          page markup
css/style.css       styles (Figma colors and layout)
js/script.js        API layer (fetchJoke) + UI layer (buttons, states)
assets/             images and icons
presentation/       project-presentation.pptx
```

## How the API integration works
1. `fetchJoke()` in `js/script.js` sends an HTTP GET with `fetch()`.
2. It checks `response.ok`, parses the JSON and validates `setup` and `punchline`.
3. The UI layer (`loadJoke()`) shows the loader, calls `fetchJoke()`, writes the result into the card, or shows the error state.

## Run locally
Download or clone the repository and open `index.html` in a browser. For the Clipboard API use `http://localhost` (for example `python -m http.server 8000`) or the published HTTPS link.

## Screenshots
_Add screenshots here: `assets/screenshot-desktop.png`, `assets/screenshot-mobile.png`._

## Deployment
Live site: https://azmsgit.github.io/JokeGeneratorWithApiProject/
Repository: https://github.com/AZMSGIT/JokeGeneratorWithApiProject

## Author
Malikov Azimbek, group CSC 25, Ala-Too International University.
