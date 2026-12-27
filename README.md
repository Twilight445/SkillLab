# SkillLab

## Odisha ExamLab

Odisha ExamLab is a planned browser-based simulator for candidates preparing for computer skill tests in Odisha. It targets low-end Windows PCs and unreliable internet connections.

## Planned practice

- Take timed English and Odia typing tests and review accuracy, speed and frequent mistakes.
- Complete spreadsheet exercises with checks for formulas and calculated values.
- Practice document formatting with a self-assessment rubric.
- Save results as JSON or a PNG scorecard.

The planned exam presets cover OSSC CGLRE, OSSSC Junior Assistant, PEO and RI, OPSC ASO, and Odisha High Court Typist and ASO. Check the latest official exam notice for rules and qualifying marks.

## Development

The three untimed warm-ups clear when closed. Choose a practice preset to see sample typing targets or select Odia for an Odia passage. Targets are illustrative. The browser remembers the preset and current page when local storage is available. Warm-ups do not produce scores.

Run `node --test` to check the sample data and Zustand persistence.

Use Node.js 22.12+ or 24 LTS. Run `npm ci` to install dependencies and `npm run dev` to start Vite. Run `npm run build` to generate the static site in `dist/`, then `npm run preview` to check it locally.

Read [project rules](AGENTS.md), [module contracts](CONTRACTS.md) and [build progress](PROGRESS.md) before making changes. Use the [task template](PROMPT_TEMPLATE.md) to define the scope and checks for each phase.
