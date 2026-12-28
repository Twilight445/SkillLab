# SkillLab

## Odisha ExamLab

Odisha ExamLab is a browser-based simulator for candidates preparing for computer skill tests in Odisha. It targets low-end Windows PCs and unreliable internet connections.

## Typing practice

Choose a preset and open **Timed typing test**. Use your system keyboard or input method for English or Odia. The first committed character starts a ten-minute countdown. The passage repeats if you reach the end. Leaving early discards the attempt.

At expiry, review speed, accuracy and frequent mistakes or retry the same preset. Completed scores stay in local storage when available. The app does not save your typed passage. These are practice targets. Check the recruitment notice for official rules.

## Spreadsheet practice

Choose **Open spreadsheet** to edit a blank workbook. Type a cell address or range in the address box and press Enter. F2 edits the current cell. Tab moves right and Enter moves down. Use Ctrl+Z and Ctrl+Y for undo and redo.

Select a range to change fonts, colours, alignment, borders or number formats. Merge requires all cells except the top-left one to be empty. The Cells menu inserts or deletes a single row or column at the active cell.

Drag the green handle down or right to repeat a selection with adjusted formulas. Ctrl+D fills from the first row and Ctrl+R from the first column. The ribbon copies within the workbook. Ctrl+C and Ctrl+V also transfer tab-separated text. Unmerge before copying or filling. Range operations support up to 10,000 cells at a time.

The workbook lasts until you leave or reload the page. Enter 20000 in A1, `=A1*12%` in B1 and `=SUM(A1:B1)` in C1. C1 should show 22400. Change A1 to 25000 and the total updates to 28000.

Type `=SU` and press Tab to complete SUM. Drag across cells to insert a range, close the parenthesis and press Enter. Use F4 with the caret on a reference to cycle between relative, absolute and mixed references. Alt+= suggests an AutoSum range. **Show formulas** or Ctrl+grave toggles the grid between formulas and results.

Use English function names, commas between arguments, a decimal point and double quotes for text. For a sheet named Salary Sheet, enter `='Salary Sheet'!B2`. Dates use Excel's 1900 serial system. Use `=TEXT(TODAY(),"yyyy-mm-dd")` for a formatted date. TODAY and NOW refresh on workbook changes.

The simulator supports the [practice function library](src/modules/spreadsheet/engine/functions/registry.js), scalar results and rectangular ranges. It does not support external workbook references, spilling arrays or every Excel compatibility option. Circular dependencies show #CIRC!. File saving and automatic grading are scheduled for later milestones.

## Word, PowerPoint and results

Open Word to format a notice or meeting minutes. Open PowerPoint to make a three-slide presentation. Submit the checklist to save a self-assessed score. Recent results and Scorecard let you review, retry and download a PNG or JSON report. Spreadsheet practice remains unscored.

## Offline practice and installation

Open the production site over HTTPS or localhost while connected. Wait for **Ready offline** on the dashboard. You can then reopen the same URL in that browser and use all four modules without a connection. The dashboard shows **Working offline** when the browser reports no connection.

Choose **Install app** when offered or use the browser's install menu. On iPhone or iPad, use Safari's Share menu and choose **Add to Home Screen**. Installation is optional. Finish your work and close every ExamLab tab and app window before reopening to use a waiting update.

Offline files and completed scores are local to this browser. Clearing site data removes them and the browser may evict cached files under storage pressure. Documents, slides, workbooks and unfinished tests are not restored after closing or reloading.

## Development

The three untimed warm-ups clear when closed. Choose a practice preset to see sample typing targets or select Odia for an Odia passage. Targets are illustrative. The browser remembers the preset and scores when local storage is available. Warm-ups do not produce scores.

Run `node --test` to check sample data, Zustand persistence, typing scores, editing restrictions, workbook operations and formula calculations.

Use Node.js 22.12+ or 24 LTS. Run `npm ci` to install dependencies and `npm run dev` to start Vite. Run `npm run build` to generate the static site in `dist/`, then `npm run preview` to check it locally.

The service worker runs only in production builds. Deploy the complete `dist/` folder together, including `sw.js` and the manifest. Avoid long-lived HTTP caching for `sw.js` and `index.html`. For the optional offline smoke test, install Python Playwright and Chromium, build, then run `python3 tests/offline.py`. It checks a nested deployment path and shuts down its local server before exercising the app.

Read [project rules](AGENTS.md), [module contracts](CONTRACTS.md) and [build progress](PROGRESS.md) before making changes. Use the [task template](PROMPT_TEMPLATE.md) to define the scope and checks for each phase.
