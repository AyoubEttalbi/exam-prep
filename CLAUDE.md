# Exam-prep guides: how to build one (instructions for any AI agent)

This folder holds interactive exam-preparation guides, one self-contained HTML file per module (Oracle 19c, Unix administration, Analyse des données, Mobile Android, Machine Learning). All share one design and engine, kept in `template/`. **`Oracle_19c_Exam_Prep.html` is the model** for tone, length, structure and diagrams.

When the student asks for a new guide, produce the same kind of file: write only the content and build it with `template/build.py`. Don't invent a new design. `backup-2026-12-26/` holds the previous long versions, and `quiz-prep-not-exam/` is unrelated.

---

## 1. Context about the student

- Engineering student at EMSI (Morocco), semester S7. Course folders are in `/home/ayoub/school/s7/<module>/`.
- The courses and exams are in **French**. The student talks to the agent in **English**.
- Exams are often **practical** (commands on a VM) plus course questions and multiple-choice questions. Look for past exams or graded tests ("contrôle") in the module folder and **copy their format** for the mock exam.
- The student wants one file that covers **everything**, is **easy to understand**, isn't boring, has **worked examples with corrections**, **diagrams**, and a **mock exam at the end**.
- Language rule:
  - Explanations in **English**.
  - **Key terms in French**, written as `<span class="fr">…</span>`.
  - **Flashcards and the mock exam in French**, because that's how answers are written on exam day.
  - Chapter quizzes in English.

---

**Past exams:** `exam-prep/Exams 4IIR S1 25-26.pdf` holds scanned 2025-2026 papers for the semester's modules (no text layer: render with `pdftoppm` and read the images). Check it before writing any mock exam. Administration Oracle is on pages 5-8 (40 tick-box questions, several answers possible, 2 h). Unix is on pages 10-12, Machine Learning 13-14, Mobile 27-28, Analyse des données 29-34.

## 2. Workflow (follow these steps in order)

1. **Inventory everything** in the module folder: PDFs, docx, rtf, odt, zip/rar, images, scripts, and the student's own TP reports (`compte rendu`).
   - Unpack archives into the scratchpad, never into the course folder.
   - **RAR5 warning:** `bsdtar` silently lists only the first few entries of RAR5 archives. If a big .rar seems to contain almost nothing, scan its names with `strings -n 8 file.rar | grep -i '\.pdf'`. To extract it, ask the student's permission first, then download 7-Zip into the scratchpad only:
     `conda create -y -p <scratch>/tools/7zenv -c conda-forge --override-channels 7zip`, then `<scratch>/tools/7zenv/bin/7zz x file.rar`.
   - Convert documents to text: `pdftotext -layout f.pdf out.txt`. Look at images with the Read tool: lab photos often reveal topics that have no slides.
2. **Read all of it.** Separate:
   - the **teacher's courses** (slides) and **TP/atelier statements**: the core;
   - the **student's reports**: what was *really observed*, used in the worked examples;
   - **past exams / contrôles**: the exam format;
   - **prerequisite courses** (e.g. last year's): a short refresher chapter 1 at most.
3. **Map the chapters**: one chapter per course part (in course order), merged or split by topic. Write down which source each chapter comes from. If a topic has no slides (only a test or photos), say so in the guide's “Where each chapter comes from” box.
4. **Write** `meta.json`, `body.html` and `data.js` in a scratchpad folder (§4, §5). The scratchpad can be wiped; to change a guide later, edit the final file in `exam-prep/` directly.
5. **Build**: `python3 template/build.py <folder> <Module>_Exam_Prep.html` (§6).
6. **Verify** (§8), fix, re-verify. Then send the file to the student and summarise.

---

## 3. Method (why the pages look like this)

Retrieval practice (questions answered before reading the answer), spaced repetition (flashcards that come back), worked examples, a diagram beside each key mechanism, and a practice exam mixing all lessons. Keep the explanation of the method to a few lines: the student wants the course, not the research.

The student asked for guides that someone who knows nothing about the module can follow: **simple, short (about 60-85 KB), no unnecessary parts, white theme, wide page with a width slider**.

---

## 4. Page structure (`body.html`)

A list of `<section id="…" data-nav="menu label">` followed by a `<footer>`. Lessons also take `data-num="1"` and `data-got` (adds the "I can explain this" box and counts in the progress bar); other sections take `data-num="★"`. The menu is built from these.

1. `start`: what last year's exam looked like, topic weights counted from the real paper (`figure.weights`), how to study (`div.steps`).
2. `l1`…`lN`: one short lesson each. `div.kicker` (lesson, minutes, how many exam questions), `h2`, `div.one` (one-sentence summary), plain explanations, analogies, tables, diagrams, `div.note` (`.trap` for exam traps, `.memo` for mnemonics), and `<div data-check="l1"></div>` for the "Check yourself" questions.
3. `sheet`: the cheat sheet, with error messages.
4. `cards`: `<div id="deck"></div>`.
5. `past`: the real past exam, `<div data-exam="past"></div>`.
6. `mock`: new questions in the same format, `<div data-exam="mock"></div>`.

Exam scores are out of 20; add `data-total="N"` if the tick-box part is worth less. Written, code and calculation questions go in the body as the question plus `<details><summary>Correction</summary><div>…</div></details>` with the marking scheme.

---

## 5. Data (`data.js`, plain JavaScript)

```js
// question: [text, options, indexes of the right options, explanation]
const PAST=[["Question ?",["A","B","C","D"],[0,2],"Why."], …];
const MOCK=[…];
const CHECKS={l1:[[…]], l2:[[…]]};      // keys = data-check attributes
const CARDS=[["Question ?","Réponse."], …];
```

Indexes are 0-based. Text is inserted as plain text (no HTML). Exam questions and flashcards are in French; lesson checks can be either. A paper's answers are your judgement unless it has a key: say so, and flag debatable ones in the explanation.

---

## 6. Building

`meta.json`: `{"title":"…","brand":"…<br>…","sub":"Module · EMSI S7","prefix":"xyz_"}`. Each guide needs its own `prefix` (localStorage), or progress gets mixed up. Used so far: `ora2_`, `unix2_`, `adr2_`, `mob2_`, `ml2_`.

`template/build.py` adds `template/style.css` and `template/engine.js`, then checks tag balance, JS syntax, answer indexes, `data-check` keys and duplicate ids. It writes nothing if a check fails.

---

## 7. Diagrams: inline SVG rules

- Write `<figure><svg viewBox="0 0 760 H">…</svg><figcaption>…</figcaption></figure>`, or use the HTML blocks `.steps`, `.nest`, `.row`/`.tile` for flows and hierarchies.
- Colour comes from classes, not attributes: rects `bm` (blue), `bp` (purple), `bf` (amber), `bn` (plain), `ba` (green accent); lines `ln`; arrowheads `hd`; text `h` (bold) and `s` (small, muted).
- Arrowheads: define a `<marker>` with a **unique id per diagram**.
- **Text width**: about 6.5 px per character at font-size 12.5, about 7.5 px at 14, and about 7.8 px for monospace 13. Make boxes wide enough, because text that overflows its box is the most common defect.
- Never put a label on top of a line. Move it above or below, enlarge the viewBox, or move it to the `figcaption`. For curved arrows, put labels outside the curve's lowest point.
- For aligned binary or monospace text, use one `<text xml:space="preserve" style="white-space:pre;font-family:var(--mono)">` with `<tspan>` colours, not separate x positions. **Both parts of the inline style are required**: the page CSS sets `svg text{font-family:var(--sans)}`, which overrides a `font-family="monospace"` attribute, and Chrome collapses the spaces without `white-space:pre`.
- Diagram types that worked well:
  - the global architecture or big picture;
  - step-by-step flows (boxes + arrows): boot chain, INSERT/COMMIT, partition → format → mount;
  - state machines: startup states, PDB lifecycle, job states;
  - stacks: LVM PV → VG → LV;
  - sequence diagrams: DHCP DORA;
  - anatomy of a line: `/etc/passwd`, `rwx` permissions, SELinux context;
  - decision trees: losing a redo log;
  - timelines: full / incremental / differential backups.

---

## 8. Verification checklist (do all of it before delivering)

1. `build.py` says OK.
2. Open the file in the browser pane with a new query string (`…html?v=2`). No console errors.
3. No horizontal overflow at desktop and at 375 px wide.
4. **Look at every diagram**, and check `getBBox()` of every `<text>` for overlaps and spills.
5. Click-test: ticking the right answers gives the full mark in both exams and nothing ticked gives 0; a lesson check, a flashcard, the progress bar and the width slider work.
6. Clear localStorage and reset the viewport.

---

## 9. Content rules (what makes these guides good)

- Cover **all** of the teacher's material. Every command, file, option and error code in the slides must appear somewhere (table, flashcard or quiz).
- Use the **student's real observations** from their reports in the worked examples (e.g. actual device names, sizes, error messages).
- Point out **exam traps** explicitly:
  - wrong-looking statements in the course (e.g. Atelier 10 has *get/put* reversed);
  - classic errors (ORA-01623/01624, `groupdel` on a primary group, `usermod -G` without `-a`).
- Prefer **tables** over prose for comparisons, commands and states.
- Keep explanations short, concrete and in the second person. No filler.
- Be honest: if something isn't covered by the provided material, say where the content came from instead (past test, photos, standard practice).
- Mock exam corrections must be **complete commands** plus the **marking scheme**, written in French.

---

## 9b. Modules where the exam is code or calculations

- **Programming modules (e.g. Mobile):** the exam asks for code written on paper. Solve the teacher's mock exam **in full** in the worked examples (complete classes, not fragments) and give the **marking scheme** in the corrections. Add "Your turn" exercises that ask for whole methods.
- **Maths/statistics modules (e.g. Analyse des données):** recompute every number of the slides and of the student's outputs before writing them (use `Rscript` or Python), include hand-calculation exercises, and add "read this R output" questions to the mock exam.
- Follow the real paper's split between tick-box, written and code questions, and say in the guide which format it is.
- Before delivering, run the **SVG overlap/overflow check** from §8 on every diagram; complex diagrams (state machines with return arrows) should use orthogonal polylines with labels placed away from the lines.

---

## 10. Delivery

- Save the file as `exam-prep/<Module>_Exam_Prep.html` (all guides live in this folder).
- Send it with the SendUserFile tool (`display: render`).
- Summarise for the student, in English:
  - what's inside (lessons, number of flashcards and questions, the exam format);
  - what was verified;
  - any gaps in the source material.
- When the student adds new course files later, find what's new (`find -newer`), read it, and update the existing guide: lessons, data, exams and cheat sheet. Don't rebuild it from scratch.
