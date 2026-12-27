# SkillLab

## Odisha ExamLab

Odisha ExamLab is a browser-based simulator for candidates preparing for computer skill tests in Odisha. It targets low-end Windows PCs and unreliable internet connections.

## Typing practice

Choose a preset and open **Timed typing test**. Use your system keyboard or input method for English or Odia. The first committed character starts a ten-minute countdown. The passage repeats if you reach the end. Leaving early discards the attempt.

At expiry, review speed, accuracy and frequent mistakes or retry the same preset. Completed scores stay in local storage when available. The app does not save your typed passage. These are practice targets. Check the recruitment notice for official rules.

## Spreadsheet practice

Choose **Open spreadsheet** to edit a blank workbook. Type a cell address or range in the address box and press Enter. F2 edits the current cell. Tab moves right and Enter moves down. Use Ctrl+Z and Ctrl+Y for undo and redo.

This workbook lasts until you leave or reload the page. The formula bar accepts text, including formulas. Calculation, saved workbooks and grading are scheduled for later milestones.

## Planned features

- Complete spreadsheet exercises with checks for formulas and calculated values.
- Practice document formatting with a self-assessment rubric.
- Save results as JSON or a PNG scorecard.

The planned exam presets cover OSSC CGLRE, OSSSC Junior Assistant, PEO and RI, OPSC ASO, and Odisha High Court Typist and ASO. Check the latest official exam notice for rules and qualifying marks.

## Development

The three untimed warm-ups clear when closed. Choose a practice preset to see sample typing targets or select Odia for an Odia passage. Targets are illustrative. The browser remembers the preset and current page when local storage is available. Warm-ups do not produce scores.

Run `node --test` to check sample data, Zustand persistence, typing scores and editing restrictions.

Use Node.js 22.12+ or 24 LTS. Run `npm ci` to install dependencies and `npm run dev` to start Vite. Run `npm run build` to generate the static site in `dist/`, then `npm run preview` to check it locally.

Read [project rules](AGENTS.md), [module contracts](CONTRACTS.md) and [build progress](PROGRESS.md) before making changes. Use the [task template](PROMPT_TEMPLATE.md) to define the scope and checks for each phase.
