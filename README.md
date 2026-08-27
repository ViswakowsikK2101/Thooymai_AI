# Thooymai AI

[![Website](https://img.shields.io/website?url=https%3A%2F%2Fthooymai-ai.vercel.app)](https://thooymai-ai.vercel.app)  
[![Languages](https://img.shields.io/github/languages/top/ViswakowsikK2101/Thooymai_AI)](https://github.com/ViswakowsikK2101/Thooymai_AI)

A modern TypeScript-first AI application combining TypeScript front-end tooling with Python-based AI utilities. Thooymai AI (Thooymai_AI) aims to provide a polished developer experience and a delightful UX for interacting with AI features.

Homepage: https://thooymai-ai.vercel.app

---

## Key Features

- TypeScript-based frontend and tooling (primary language)
- Python utilities and AI models for inference and data processing
- Clean, modular structure designed for easy contribution and extension
- Ready-to-deploy (Vercel) demo available

## Tech Stack

- Primary: TypeScript (≈90%)
- Supporting: Python
- Deployment: Vercel

## Demo
Visit the live demo: https://thooymai-ai.vercel.app

## Getting Started

These instructions assume Node.js (14+) and npm or yarn are installed.

1. Clone the repository

```bash
git clone https://github.com/ViswakowsikK2101/Thooymai_AI.git
cd Thooymai_AI
```

2. Install dependencies

```bash
npm install
# or
# yarn install
```

3. Run locally

```bash
npm run dev
# or
# yarn dev
```

Open http://localhost:3000 in your browser (or the port shown in the terminal).

## Configuration

- Environment variables (if any) should be added to a `.env.local` file at the project root.
- Check `package.json` and any `config` or `src` folders for environment variable names the app expects.

## Development

- Code is written in TypeScript — prefer strict typing and small, well-tested modules.
- Linting and formatting: follow project ESLint / Prettier rules (if present).
- Tests: add unit/integration tests alongside features.

Suggested scripts (adjust if your package.json differs):

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --ext .ts,.tsx"
  }
}
```

## Contributing

Contributions are very welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes with clear commit messages
4. Run tests and linters
5. Open a pull request describing the change and motivation

If you'd like help picking issues or features to work on, open a discussion or issue in this repository.

## Roadmap

- Add more polished examples and walkthroughs
- Provide a CLI for local AI utilities
- Add CI (GitHub Actions) and tests

## License

This repository currently does not include a license file. If you want this project to be open source, consider adding a license (for example, MIT) in a `LICENSE` file.

## Maintainer

Owned by @ViswakowsikK2101 — https://github.com/ViswakowsikK2101

---

If you want, I can expand the README with screenshots, badges (build/test coverage), or usage examples for specific features in the project.
