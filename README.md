# Campus Clash — Would You Rather Generator

A zero-dependency, college-themed **Would You Rather** web application built for club orientations, icebreaker rounds, and student socials. Open `index.html` in any browser — no build step or server required.

## Features

- **70+ Curated College Prompts** across 6 categories:
  - Classes & Exams
  - Dorm & Roommates
  - Dining & Late Night
  - Campus & Clubs
  - Hot Takes
  - College Superpowers
- **Club Vibe Presets**: Prioritize tailored questions for Tech/CS, Art/Design, Sports/Outdoors, Music/Theater, Business/Debate, or Service/Cultural clubs.
- **Heat Level Filters**: Switch between *Chill*, *Debate Fuel*, and *Pure Chaos*.
- **Live Room Poll & Solo Pick Modes**: Tally hands raised for Option A vs. Option B with `+`/`−` steppers and an animated tug-of-war split bar, or switch to Solo Pick.
- **Round Countdown Timer**: Built-in `15s`–`90s` timer with visual progress bar and toggleable chime sound.
- **Orientation Deck Builder**: Star favorites into a reorderable lineup, play through your deck sequentially, copy a formatted script for Discord/slides, or export/import JSON.
- **Custom Question Creator & Remix Mode**: Add club-specific inside jokes (persisted in `localStorage`) or mash up spontaneous prompts with **Remix**.
- **Big-Screen Presenter Mode**: Full-viewport view for projectors (`F` to toggle, `Space` next, `Z` back, `A`/`B` vote, `R` reset, `S` save, `T` timer, `Esc` exit).
- **Light & Lecture Hall Dark Themes** + subtle confetti bursts and Web Audio sound effects.

## Quick Start

1. Download or clone this repository.
2. Open `index.html` in any modern web browser.

## Project Structure

- `index.html` — App layout, VS Arena, Orientation Deck drawer, and Custom Question modal
- `styles.css` — Collegiate-poster design system, light/dark themes, and Presenter Mode styles
- `questions.js` — Question bank, categories, club presets, and remix ingredients
- `app.js` — Interactive generator, voting, timer, deck builder, `localStorage` persistence, and keyboard shortcuts

## GitHub Pages

To host this live for free, enable **Settings → Pages → Deploy from a branch (`main` / root)** in your repository.
