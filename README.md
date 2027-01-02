# Fatherfog 0e Companion App

A mobile-first web app for creating *Fatherfog 0e* characters and making their rolls at the table.

**Use the app:** <https://nathaniellee.github.io/fatherfog-companion-app/>

Characters are saved only in the browser you create them in. Clearing your site data deletes them.

## Features

- Create a character step by step:
  - Roll stats and saves.
  - Select class.
  - Choose rucksack.
  - Roll cloak, brooch, trinket, and coin.
  - Pick skills.
- Save multiple characters and view their character sheets.
- Make Stat and Save rolls for your active character.

## Running the App Locally

Requires [Node.js](https://nodejs.org/) 24 (or 22.22+) and npm.

```bash
npm install
npm run dev -- --host
```

Once the server starts, your terminal will display something like this:

```text
VITE v8.x.x  ready in 200 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.42:5173/
```

- **On the same computer:** Open the **Local** URL (`http://localhost:5173/`) in your browser.
- **On a phone or tablet (same Wi-Fi):** Open the **Network** URL shown in your terminal (e.g., `http://192.168.1.42:5173/`). Make sure to use `http://`, not `https://`, and keep the terminal window open while using the app.

Press `Ctrl+C` in the terminal to stop the server when you're done.

## Local Development

```bash
npm run dev      # start the dev server (localhost only)
npm test         # run the tests
npm run build    # typecheck and build for production
npm run preview  # serve the production build locally
```

## Documentation

- [docs/SPEC.md](docs/SPEC.md): game rules and application specification
- [CLAUDE.md](CLAUDE.md): project structure, architecture, and conventions

## License

This project's source code is licensed under the [MIT License](./LICENSE). *Fatherfog 0e* game rules, terminology, and any associated third-party content remain the property of their respective owners and are not covered by this license.
