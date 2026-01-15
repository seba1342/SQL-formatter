(function() {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const copyBtn = document.getElementById('copy-btn');

  let debounceTimer;
  let lastFormatted = '';

  function cleanupSQL(raw) {
    let sql = raw.trim();

    if (!sql) return '';

    // Handle JSON-stringified input (wrapped in quotes)
    if ((sql.startsWith('"') && sql.endsWith('"')) ||
        (sql.startsWith("'") && sql.endsWith("'"))) {
      try {
        sql = JSON.parse(sql);
      } catch {
        // Not valid JSON, strip outer quotes and continue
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

  function formatSQL(sql) {
    if (!sql) return '';

    try {
      return sqlFormatter.format(sql, {
        language: 'postgresql',
        keywordCase: 'upper',
        indentStyle: 'standard'
      });
    } catch (e) {
      // If formatting fails, return cleaned but unformatted SQL
      return sql;
    }
  }

  function highlightOutput(formatted) {
    output.textContent = formatted;
    if (formatted) {
      hljs.highlightElement(output);
    }
  }

  function processInput() {
    const cleaned = cleanupSQL(input.value);
    const formatted = formatSQL(cleaned);
    lastFormatted = formatted;
    highlightOutput(formatted);
  }

  function debounce(fn, delay) {
    return function() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(fn, delay);
    };
  }

  async function copyToClipboard() {
    if (!lastFormatted) return;

    try {
      await navigator.clipboard.writeText(lastFormatted);
      copyBtn.textContent = 'Copied!';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('copied');
      }, 1500);
    } catch (e) {
      console.error('Failed to copy:', e);
    }
  }

  // Event listeners
  input.addEventListener('input', debounce(processInput, 300));
  copyBtn.addEventListener('click', copyToClipboard);

  // Process on page load if there's content
  if (input.value) {
    processInput();
  }
})();
