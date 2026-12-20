# Exam-prep guides: how to build one (instructions for any AI agent)

This folder holds interactive exam-preparation guides, one self-contained HTML file per module:

- `Oracle_19c_Exam_Prep.html`: Administration Oracle 19c (5 chapters)
- `Unix_Admin_Exam_Prep.html`: Administration Unix/Linux (12 chapters). **This is the reference template.**
- `Analyse_Donnees_Exam_Prep.html`: Analyse des données with R (11 chapters; storage prefix `adr_`)
- `Mobile_Android_Exam_Prep.html`: Programmation Mobile / Android in Java (8 chapters; storage prefix `mob_`). Code-writing exam: its exercises ask for full Java/XML corrections.

When the student asks for a guide for another module, **produce the same kind of file, the same way**. Don't invent a new design. Copy the CSS and JavaScript engine from an existing guide (recipe in §6) and only write new content.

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
4. **Write the content** section by section, in separate HTML fragment files in the scratchpad.
   - The scratchpad can be **wiped between sessions**. To update an existing guide later, edit the final file in `exam-prep/` directly. Split it on the section separator, which is the HTML comment made of a row of `=` signs inside `<!-- … -->` (copy it exactly from the existing file), edit, rejoin.
5. **Write the data** (flashcards, quizzes, exam multiple-choice) as JS objects (§5).
6. **Assemble**: head + CSS (copied), sections, data `<script>`, engine (copied). Save to `exam-prep/<Module>_Exam_Prep.html`.
7. **Verify** (§8), fix, re-verify. Then send the file to the student and summarise.

---

## 3. Evidence-based method (the reason for the structure)

Explain this in section 0 of every guide, as a table with these references:

| Technique | How the guide applies it | Evidence |
|---|---|---|
| Retrieval practice | Warm-up before each chapter, hidden answers, flashcards, quizzes | Roediger & Karpicke 2006; Dunlosky et al. 2013 (“high utility”) |
| Spaced repetition | 6-day plan revisiting chapters; “à revoir” cards come back | Cepeda et al. 2006 |
| Interleaving | “Mixed practice” section + mock exam mixing all chapters | Rohrer & Taylor 2007 |
| Dual coding | A diagram next to each key mechanism | Mayer 2009 |
| Worked examples | Fully solved TP, then a similar exercise to solve | Sweller 1988 |

Also include “The 3 rules”: guess before revealing (pretesting effect), say or write the answer, and tick “I can explain this” only when it's true.

---

## 4. Required page structure (in this order)

Every `<h2>` has an `id` and a `<span class="num">N</span>`. The table of contents and progress bar are built automatically from them.

1. **Header**: `chip` listing what's covered, `<h1 class="title">`, `<p class="lead">`.
2. **`h2#method` (0): How to use this guide**: the method table, the 3 rules, a language note, and a **6-day plan** (`div.grid` > 6 × `div.tile` with `.d` day, `.t` title, `<p>`).
3. **Sources box**: `div.box.key` “Where each chapter comes from”, honest about gaps.
4. **`h2#map` (★): The big picture**: one large SVG diagram of the whole module + a mnemonic `div.box.hook`.
5. **`h2#ch1` … `h2#chN`: chapters.** Each chapter has, in order:
   - `<p>` with chips: `Source: …` and `≈ NN min`;
   - **Warm-up**: `div.box.warm` with 3 questions + `<details><summary>Reveal</summary><div>…</div></details>`;
   - `h3` sub-sections numbered `N.1`, `N.2`…, each with `id="chN-k"`: short explanations, **tables** for comparisons and commands, `pre` code blocks, and **SVG diagrams** in `<figure>…<figcaption>`;
   - boxes: `div.key` (key idea), `div.trap` (exam trap / classic mistake), `div.hook` (mnemonic);
   - **at least one** `div.worked` with the full solution of the real TP/atelier, using the student's observed results;
   - **at least one** `div.ex` “Your turn” exercise with `<details><summary>Correction</summary><div>…</div></details>`;
   - `<h3>Flashcards: chapter N</h3><div class="deck" data-deck="chN"></div>`;
   - `<h3>Quick quiz: chapter N</h3><div class="quiz" data-quiz="chN"></div>`;
   - `<label class="gotit"><input type="checkbox" data-sec="chN"> I can … without looking</label>`.
6. **`h2#errors`: error-message table** (message / cause / fix), e.g. all ORA- codes, or Linux error messages.
7. **`h2#mixed`: mixed practice**: 2–4 realistic scenarios mixing chapters + a quick-fire list, all with hidden corrections.
8. **`h2#sheet`: the 1-page sheet**: a two-column table (topic | what to remember), to read the night before.
9. **`h2#exam`: mock exam, in French, out of 20, 2 h**, in the format of the real past exam:
   - `div.exam-bar` with `#timer`, `#tstart`, `#tpause`, `#treset`, `#showcorr` (these exact ids);
   - **Partie A**: 10 multiple-choice questions × 0.5 = 5 pts: `<div class="quiz" data-quiz="exam" data-mode="exam"></div>` (graded by a “Corriger le QCM” button);
   - **Partie B**: course questions;
   - **Partie C** (and/or D): practical commands or a case study;
   - each question has `<div class="answer-space">…</div>`, then `<div class="corr"><b>Correction X</b>…</div>` with the **marking scheme** in italics. `.corr` blocks stay hidden until `#showcorr` toggles `body.show-corr`;
   - section points go in `<span class="pts">`;
   - end with a `div.box.key` “After the mock exam: what to do with your score” (16–20 / 11–15 / <11), and a muted footer paragraph listing sources and the learning-science references.

Chapter sizes used so far: 45–90 min of reading each, about 8–25 flashcards and 4–12 quiz questions per chapter.

---

## 5. Data format (inside the `<script>`, before the engine)

```js
const DECKS = {            // flashcards — FRENCH, exam wording
ch1: [
 {q:"Question en français ?", a:"Réponse courte, <code>commande</code> autorisée (HTML)."},
 …
],
ch2: [ … ]
};
const QUIZZES = {          // chapter quizzes (English) + "exam" (French)
ch1: [
 {q:"Question?", o:["option A","option B","option C","option D"], a:1, e:"Short explanation shown after answering."},
 …
],
exam: [ {q:"1. …", o:[…], a:2, e:"…"}, … ]   // exactly 10
};
```

Rules:
- Keys must match the `data-deck` / `data-quiz` attributes.
- `a` is the **0-based** index of the correct option. Vary the position of the right answer.
- Strings use **double quotes**. Use the typographic `’` for French apostrophes, or plain `'` (fine inside double quotes). Never put a raw `"` inside a string: use `« »` or `\"`.
- HTML inside strings is allowed (`<code>`, `<b>`). Backslashes must be doubled (`\\\\IP` displays `\\IP`).
- After editing, **syntax-check the script** (§8). A stray `]` breaks the whole page.

---

## 6. Reusing the design and engine (don't rewrite them)

Copy these parts **verbatim** from `Unix_Admin_Exam_Prep.html`:

- **Head + CSS + sidebar**: everything from `<!DOCTYPE html>` up to and including `<main><div class="wrap">`. Then change only:
  - the `<title>`;
  - the sidebar `<h1>` (module name);
  - the `.sub` line (module · teacher · school).
- **Engine**: from the comment `/* ===================== FLASHCARDS` to the end of the file (`</script></body></html>`). Then change only the **localStorage prefix** (`unix_` → a new short prefix such as `net_`). Each guide needs its own prefix, or the progress of different guides gets mixed up.

Extraction recipe (tested):

```bash
python3 - <<'EOF'
src=open('/home/ayoub/school/s7/exam-prep/Unix_Admin_Exam_Prep.html').read()
head=src[:src.index('<main><div class="wrap">')+len('<main><div class="wrap">')]
engine=src[src.index('/* ===================== FLASHCARDS'):]
open('head.html','w').write(head)          # then edit title / sidebar text
open('engine.js.html','w').write(engine.replace('unix_','NEWPREFIX_'))
EOF
# final file = head.html + sections + '\n<p …footer…></p>\n</div></main>\n<script>\n' + DATA + engine.js.html
```

What the engine does (no need to change it):
- builds the table of contents from `main h2[id]`, highlights the section you're reading, and ticks chapters whose `gotit` box is checked;
- shows a progress bar (`#pfill`, `#ptext`);
- **flashcards**: flip, “✓ Je savais”, “↻ À revoir” (the card comes back later in the round and is remembered), “Seulement « à revoir »”, and a print list;
- **quizzes**: instant feedback in chapters (best score saved); exam mode grades all 10 at once and shows the mark out of 5;
- the 2 h timer and the correction toggle;
- storage that survives browsers blocking localStorage on `file://` (falls back to memory). Keep that try/catch: without it the whole script crashes on some browsers;
- print: `@media print` opens all `<details>`, hides buttons and prints flashcards as a list.

CSS classes available:
- **Boxes:** `box key` (blue), `box trap` (red), `box hook` (purple), `box warm` (amber), `worked` (green), `ex` (exercise card).
- **Text and labels:** `chip`, `fr`, `lead`, `pts`, `ok` / `ko` (green / red text in tables).
- **Layout and exam:** `grid` / `tile`, `answer-space`, `corr`.
- **Code highlighting in `<pre>`:** `<span class="c">` comment, `<span class="k">` keyword, `<span class="o">` string.

---

## 7. Diagrams: inline SVG rules

- Write `<figure><svg viewBox="0 0 780 H" xmlns="http://www.w3.org/2000/svg">…</svg><figcaption>…</figcaption></figure>`, with width 780 and the height that fits.
- Colour palette (always the same):
  - ink `#1f2328`, muted `#5b6470`;
  - blue `#2f5f9e` / `#e8f0fa`;
  - green `#2e7d4f` / `#e6f4ec`;
  - amber `#9a6b00` / `#fdf3dc`;
  - red `#b8442f` / `#fbeae6`;
  - purple `#6a4c9c` / `#f1ecf8`;
  - light grey fill `#f4f2ee`.
- Arrowheads: define a `<marker>` with a **unique id per diagram** (`a1`, `g2`, `lv1`…). Duplicate ids across diagrams break arrows.
- **Text width**: about 6.5 px per character at font-size 12, and about 7.8 px for monospace 13. Make boxes wide enough, because text that overflows its box is the most common defect.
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

1. **Tag balance**: parse with Python `html.parser` and check no tags are unclosed (ignore void/SVG tags: `meta br input line circle path rect text marker stop tspan`).
2. **JS syntax**: extract the `<script>` content and run `node --check file.js`.
3. **Open in the browser pane** (`preview_start` with the `file://` URL), size 1300×900, then:
   - after editing the file, reopen it with a new query string (`…html?v=2`): a plain reload can show the cached old version;
   - the pane is small: to read a diagram, set the viewport to about 820×560, hide `#side` and remove `main`'s margin with JS, then screenshot. You can also check text overlaps with JS (`getBBox()` of every `<text>`, pairwise intersections);
   - console has **no errors**;
   - JS check: number of `.deck .card`, the count of flashcards in `DECKS`, `.quiz .q`, `#toc a`, `figure svg` and `.gotit` all match the expectations;
   - **no horizontal overflow** outside `<pre>` (elements whose right edge is past the viewport width);
   - **look at every diagram** (scroll with `scrollTo({behavior:'instant'})`, because the page uses smooth scroll, then zoom on the region) and fix any overlapping labels or overflowing text;
   - click-test: flip a card + “à revoir”, answer a chapter quiz, answer all 10 exam questions with the intended key and check **10/10 → 5,0 / 5 pts**, toggle the correction.
4. Reset the viewport to desktop at the end.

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
- The engine's exam QCM is fixed at 10 questions × 0,5 = 5 pts. If the real exam has no QCM, keep the QCM at 5 pts and split the other 15 pts among the real exam's parts, and say so in the sources box.
- Before delivering, run the **SVG overlap/overflow check** from §8 on every diagram; complex diagrams (state machines with return arrows) should use orthogonal polylines with labels placed away from the lines.

---

## 10. Delivery

- Save the file as `exam-prep/<Module>_Exam_Prep.html` (all guides live in this folder).
- Send it with the SendUserFile tool (`display: render`).
- Summarise for the student, in English:
  - what's inside (chapters, number of flashcards, quizzes, diagrams, the exam format);
  - what was verified;
  - any gaps in the source material.
- When the student adds new course files later, find what's new (`find -newer`), read it, and update the existing guide: chapters, data, exam, error table, sheet, plan and big picture. Don't rebuild it from scratch.
