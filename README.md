# Fatherfog 0e Companion App

A mobile-first web app for creating *Fatherfog 0e* characters and making their rolls at the table.

## Features

- Create a character step by step, from stats and saves through class, equipment, and skills.
- Leave character creation partway through and pick up where you left off.
- Save multiple characters in your browser and view their full character sheets.
- Edit a saved character's name, pronouns, stats, saves, health, and hope.
- Roll stat checks, saves, hope saves, and death saves, with optional skill bonuses and advantage or disadvantage.
- See each roll's outcome, including critical results, hope loss on a failure, and death table results.

## Local Development

Requires [Node.js](https://nodejs.org/) 24 (or 22.22+) and npm.

```bash
npm install      # install dependencies
npm run dev      # start the dev server
npm test         # run the tests
npm run build    # typecheck and build for production
npm run preview  # serve the production build locally
```

## Documentation

- [docs/SPEC.md](docs/SPEC.md): game rules and application specification
- [CLAUDE.md](CLAUDE.md): project structure, architecture, and conventions

## License

This project's source code is licensed under the [MIT License](./LICENSE). *Fatherfog 0e* game rules, terminology, and any associated third-party content remain the property of their respective owners and are not covered by this license.
