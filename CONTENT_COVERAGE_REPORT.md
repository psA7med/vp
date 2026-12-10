# Visual Programming (C# & Windows Forms) — Content Coverage & Audit Report

**Course Instructor:** Dr. Sara Tarik  
**Output Directory:** `C:\Users\bidoe\OneDrive\Desktop\Study_Workspace\Visual_Programming_Lectures\`  
**Shared Design & Runtime System:**
- `index.html` — Gazette Course Portal linking all 8 lectures with trimmed hero illustrations and priority tags (entry point for GitHub Pages).
- `assets/hero/lec1.png`–`lec8.png` — Self-contained, alpha-trimmed hero illustrations for full scale and zero external relative dependencies.
- `shared/gazette-vp.css` — Locked 5-color Editorial Broadsheet / Gazette palette (Light + Warm Tinted Dark Mode), enlarged balanced Hero (`clamp(380px, 56vh, 520px)`), Visual Studio Dark C# Code Editor, PDF Figure Frames, clean unmistakable Practice tab accent.
- `shared/gazette-vp.js` — Non-blocking multi-wave theme toggle (`localStorage` persisted), 6-tab navigation engine, section-aligned 4-station + Practice winding board-game roadmap renderer (`renderWindingRoadmap`), automatic C# syntax highlighter + clean Copy button (line numbers excluded), persistent Hands-On Practice checklists.

---

## 1. Source Coverage Matrix (All 8 Lectures)

| Output File | Primary Lecture Source | Integrated Section / Extra Sources | Quiz Priority | Embedded Figures | C# Code Blocks | Practice Checklist |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `Lecture_01.html` | `Chapter 1.pdf` (104 pages) | `Sheet 1.pdf` (Examples 1–4) | Foundation | 33 PDF figs + `lec1.png` | 11 | 12 items |
| `Lecture_02.html` | `Chapter 2.pdf` (89 pages) | `Sheet 2 - 1.pdf` (Examples 4, 5, 8) | Foundation | 8 PDF figs + `lec2.png` | 11 | 4 items |
| `Lecture_03.html` | `Chapter 3.pdf` (72 pages) | `ListBox.pdf` (5p) + `Sheet 3` (Files 1–5) | Core Controls | 10 PDF figs + `lec3.png` | 11 | 3 items |
| `Lecture_04.html` | `Chapter 4.pdf` (78 pages) | `Sheet 4` (Files 1–8) | **★ Priority 2: File Handling** | 9 PDF figs + `lec4.png` | 20 | 4 items |
| `Lecture_05.html` | `Chapter 5.pdf` (52 pages) | Integrated `OpenFileDialog` + Methods | Core Modularity | 6 PDF figs + `lec5.png` | 10 | 3 items |
| `Lecture_06.html` | `Chapter 6.pdf` (93 pages) | `Sheet (5 & 6)` (Files 1–4) | **★ Priority 1: Lists (`List<T>`)** | 13 PDF figs + `lec6.png` | 16 | 4 items |
| `Lecture_07.html` | `Chapter 7.pdf` (128 pages) | `Sheet 7` (Files 1–3) | **★ Priority 3: Strings, `Split` & Struct+List+File** | 12 PDF figs + `lec7.png` | 10 | 4 items |
| `Lecture_08.html` | `Chapter 8.pdf` (76 pages) | — | UI & Multiform | 14 PDF figs + `lec8.png` | 6 | 3 items |
| **TOTAL** | **8 Chapters (692 pages)** | **7 Section Sheets + `ListBox.pdf`** | **All Priorities Covered** | **105 PDF figs + 8 Heroes** | **95** | **37 items** |

---

## 2. Explicit Scope Notes & Policy Compliance

1. **Professor's Important Notes File:** Not present in the workspace; explicitly skipped per user instruction.
2. **No MCQs / True-False Questions:** Strictly excluded across all 8 lectures per user request; every page features a prominent **Hands-On Practice (`التطبيق العملي`)** tab with practical coding tasks and persistent checklists.
3. **Solved Lecture Code vs. Assignments (`التسليمات`):**
   - All official lecture programs and code examples are transcribed verbatim (visually verified via PDF slide grids — zero guessed code) and explained thoroughly in Arabic.
   - All section assignments (`Sheet 3`, `Sheet 4`, `Sheet 5 & 6`, `Sheet 7` deliveries) state **what the assignment asks the student to build only** — no spoon-fed solutions.
4. **Top 3 Practical Quiz Priorities Highlighted:**
   - **Priority 1 — Lists (`List<T>`):** Dedicated deep coverage in `Lecture_06.html` (including explicit `List<T>` vs `ListBox` comparison table, `Add`, `Count`, `Remove`, `RemoveAt`, `IndexOf`, and `Example 12: Test Score List` reading from a file into `List<int>`) and reinforced in `Lecture_07.html` (`List<Automobile>` and `List<PhoneBookEntry>`).
   - **Priority 2 — File Handling:** Dedicated deep coverage in `Lecture_04.html` (`StreamWriter`, `CreateText`, `AppendText`, `StreamReader`, `OpenText`, `while (!inputFile.EndOfStream)`, `OpenFileDialog`, `SaveFileDialog`) and reinforced in `Lecture_05.html` (Ex. 6), `Lecture_06.html` (`using (StreamWriter ...)` + `File.ReadAllLines` + Ex. 10 & 12), and `Lecture_07.html` (Ex. 9 CSV Reader & Ex. 11 Phonebook).
   - **Priority 3 — String Processing & Data Separation:** Dedicated deep coverage in `Lecture_07.html` (`char` testing methods, `Contains`/`StartsWith`/`EndsWith`/`IndexOf`/`Substring`, `Insert`/`Remove`/`Trim`/`ToLower`/`ToUpper`, Tokenizing with `Split()`, `Trim()` before `Split()`, CSV Reader Ex. 9, and Phonebook Ex. 11).

---

## 3. Source Discrepancies Flagged Transparently

Every minor slide typo or discrepancy encountered during verbatim visual verification was preserved/resolved safely and documented clearly for the student:
1. **Chapter 1 (p.26):** Slide prose mentions changing `Size` to `200` while the accompanying properties screenshot shows `400, 100` — flagged in `Lecture_01.html`.
2. **Chapter 1 (p.100):** Slide mixes `showButton` and `showFaceButton` naming across description and code — flagged in `Lecture_01.html`.
3. **Chapter 4 (p.30):** Slide prose refers to `WriteLine` by typo while the code block and `OneTwoThree` output demonstrate `outputFile.Write(...)` — flagged in `Lecture_04.html`.
4. **Chapter 4 (p.61 & p.66):** Slides print `openFile.Filename` / `saveFile.Filename` (lowercase `n`), while C#'s case-sensitive property name in Visual Studio is `FileName` (as used correctly in Ch.5 p.38) — noted in `Lecture_04.html`.
5. **Chapter 5 (p.46):** Nested `else` branch in Example 7 repeats `"Enter an integer for your age."` instead of friend's age — noted in `Lecture_05.html`.
6. **Chapter 6 (p.36):** Slide code uses Java-style `boolean` and `.length` instead of C#'s `bool` and `.Length` — fixed to valid C# with inline note in `Lecture_06.html`.
7. **Chapter 6 (p.77):** Slide prose describes the 3rd argument of `List<T>.IndexOf(item, 2, 5)` as "ending index", whereas in .NET it is `count` (number of elements searched) — noted in `Lecture_06.html`.
8. **Chapter 7 (p.67):** Comment shows `(XXX) XXX-XXXX` (with space), while code checks `VALID_LENGTH = 13` and `str[0]=='(' && str[4]==')' && str[8]=='-'` (`(XXX)XXX-XXXX`, matching Example 7's output) — noted in `Lecture_07.html`.
9. **Chapter 7 (p.103):** Red heading omits `<Automobile>` on the left (`List carList = new List<Automobile>();`), while the code snippet directly below correctly uses `List<Automobile> carList = new List<Automobile>();`.
10. **Chapter 7 (p.113):** Example 11 (`Phonebook.ReadFile`) omits `inputFile.Close();` after the `while` loop — included as a commented best-practice line in `Lecture_07.html`.

---

## 4. Automated Verification Results

Executed across all 8 HTML files and shared assets:
- `shared/gazette-vp.js` + all inline `<script>` blocks: **PASS (`node --check`, 0 syntax errors)**
- Image integrity (`113/113` `<img>` tags across all 8 pages): **PASS (0 missing, 0 empty)**
- Internal anchors, tab panels, roadmap station jumps, and cross-lecture links (`L1`–`L8`): **PASS (0 broken links)**
- CSS class coverage against `shared/gazette-vp.css`: **PASS (0 unstyled classes)**
- PowerPoint template artifacts (`WhirlWind`, `example@example.com`, sample text): **PASS (0 found)**
- Single `<h1>` per page (minimal Hero title only) + uniform 6-tab Gazette structure: **PASS (8/8)**
