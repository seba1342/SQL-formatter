# SQL Formatter - Design Document

## Purpose

A client-side web tool that cleans up escaped/logged SQL strings and outputs pretty, runnable SQL.

## Problem

SQL copied from logs often contains escape sequences (`\n`, `\"`, `\t`, `\\`) and may be JSON-stringified, making it unrunnable without manual cleanup.

## Solution

A single-page web app with two panels:
- **Left panel:** Paste messy SQL
- **Right panel:** View cleaned, formatted SQL with syntax highlighting and copy button

## Tech Stack

- Single HTML page (no build step, no server)
- `sql-formatter` via CDN - SQL prettifying
- `highlight.js` via CDN - syntax highlighting
- Vanilla JS - cleanup logic
- CSS Grid - two-panel layout

## File Structure

```
SQL-formatter/
├── index.html    # Structure, links to CSS/JS, CDN imports
├── styles.css    # Layout and theming
└── app.js        # Cleanup logic and UI behavior
```

## Cleanup Pipeline

1. Detect JSON-stringified input (wrapped in quotes) → parse it
2. Unescape sequences: `\n` → newline, `\t` → tab, `\"` → quote, `\\` → backslash
3. Trim whitespace
4. Pass to sql-formatter for prettifying

```javascript
function cleanupSQL(input) {
  let sql = input.trim();

  // Handle JSON-stringified input
  if ((sql.startsWith('"') && sql.endsWith('"')) ||
      (sql.startsWith("'") && sql.endsWith("'"))) {
    try {
      sql = JSON.parse(sql);
    } catch {
      sql = sql.slice(1, -1);
    }
  }

  // Unescape common sequences
  sql = sql
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\');

  return sql.trim();
}
```

## UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│  SQL Formatter                                              │
├────────────────────────────┬────────────────────────────────┤
│  Input                     │  Output                  [Copy]│
├────────────────────────────┼────────────────────────────────┤
│                            │                                │
│  <textarea>                │  <pre><code>                   │
│  Paste your messy SQL      │  Cleaned & formatted SQL       │
│  here...                   │  with syntax highlighting      │
│                            │                                │
└────────────────────────────┴────────────────────────────────┘
```

## Behavior

- Output updates live as user types/pastes (debounced ~300ms)
- Copy button copies to clipboard, shows "Copied!" feedback
- Both panels scroll independently
- Dark theme for code readability

## SQL Formatter Config

```javascript
sqlFormatter.format(cleanedSQL, {
  language: 'postgresql',
  keywordCase: 'upper',
  indentStyle: 'standard'
});
```

## Out of Scope (for now)

- Dialect selector dropdown
- Format options UI
- Input history
