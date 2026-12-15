# Contributing / مشارکت

Thanks for helping make FiveM servers safer! / ممنون که کمک می‌کنی سرورها امن‌تر بشن!

## Reporting false positives or missed backdoors / گزارش اشتباه یا بکدور جاافتاده
Open an issue and include (remove anything private first):
- the **rule** that fired (or the pattern that was missed),
- a **minimal snippet** that reproduces it,
- the app version (shown in the header).

## Pull requests
1. Fork and create a branch: `git checkout -b feature/my-change`
2. Keep the scanner **read-only** — it must never execute, modify or upload scanned files.
3. Rule changes live in `src/engine.js`; every rule needs **both** `fa` and `en` text (`title`, `why`, `fix`).
4. Keep the UI bilingual (RTL + LTR).
5. Keep the SPDX/copyright header in every file and do not remove `NOTICE.md` terms.
6. Open the PR with a short description and an example that shows the change.

## License of contributions
By submitting a contribution you agree it is licensed under **AGPL-3.0-only** with the additional terms in `NOTICE.md`.
