# calendar

A clean monthly HTML calendar with support for event tags and color labels.

## Features

- Month navigation
- Click any day to add an event
- Tag + color for each event
- Tag color legend

## Run

Run the local server so the `.env` key is injected into the page:

```bash
node server.js
```

Then open the printed local URL. The server starts on `8000` and falls back to the next free port if needed.

If you only want to preview the layout without holidays, you can still open `index.html` directly in the browser, or serve locally:

```bash
python3 -m http.server 8000
```