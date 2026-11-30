// Fails when a docs example uses a zn-* tag or attribute the component manifest doesn't know.
import fs from 'node:fs';
import path from 'node:path';

const manifest = JSON.parse(fs.readFileSync('dist/custom-elements.json', 'utf8'));

// Attributes read by a parent, a sibling or CSS rather than declared by the element itself
const allowed = {
  '*': ['id', 'class', 'style', 'slot', 'hidden', 'title', 'role', 'tabindex', 'dir', 'lang', 'part', 'popover', 'span',
    'stack-order', 'locked', 'tab'],
  'zn-button': ['dialog-closer', 'slideout-closer', 'split-pane-focus', 'ref-tab', 'context-menu-trigger', 'editor-id',
    'editor-content-id', 'editor-mode', 'submit', 'align', 'primary', 'secondary', 'category'],
  'zn-option': ['dot', 'type'],
  'zn-chart': ['metric', 'by'],
  'zn-input': ['omit-empty', 'category', 'group', 'dark-value'],
  'zn-tile': ['private', 'original', 'value'],
  'zn-nav-item': ['value'],
  'zn-inline-edit': ['private', 'original'],
  'zn-tabs': ['flush', 'flush-x', 'no-scroll'],
  'zn-navbar': ['highlight'],
};

// Sub-elements registered by their parent component, so absent from the manifest
const unlistedTags = new Set(['zn-kanban-column', 'zn-kanban-item', 'zn-flow-filter', 'zn-flow-filter-field',
  'zn-flow-operator', 'zn-flow-option', 'zn-flow-step', 'zn-flow-unit', 'zn-editor-tool', 'zn-editor-quick-action']);

const known = new Map();
for (const mod of manifest.modules) {
  for (const decl of mod.declarations ?? []) {
    if (!decl.tagName) continue;
    const attrs = new Set([...allowed['*'], ...(allowed[decl.tagName] ?? [])]);
    for (const a of decl.attributes ?? []) attrs.add(a.name);
    for (const m of decl.members ?? []) if (m.attribute) attrs.add(m.attribute);
    known.set(decl.tagName, attrs);
  }
}

export function check(markdown) {
  const problems = [];
  for (const [, block] of markdown.matchAll(/```html:preview[^\n]*\n([\s\S]*?)```/g)) {
    const html = block.replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
    for (const [, tag, rest] of html.matchAll(/<(zn-[a-z0-9-]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
      const attrs = known.get(tag);
      if (!attrs) {
        if (!unlistedTags.has(tag)) problems.push(`unknown tag <${tag}>`);
        continue;
      }
      const names = rest.replace(/=\s*("[^"]*"|'[^']*'|[^\s>]+)/g, ' ').match(/[^\s/]+/g) ?? [];
      for (const name of names) {
        if (/^(data-|aria-|on|@|\.|\?)/.test(name) || attrs.has(name)) continue;
        problems.push(`<${tag}> has no attribute "${name}"`);
      }
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = 'docs/pages';
  let failed = 0;
  for (const file of fs.readdirSync(dir, {recursive: true}).filter(f => f.endsWith('.md'))) {
    for (const problem of new Set(check(fs.readFileSync(path.join(dir, file), 'utf8')))) {
      console.error(`${path.join(dir, file)}: ${problem}`);
      failed++;
    }
  }
  if (failed) {
    console.error(`\n${failed} docs example problem(s). Fix the example, or add the attribute to "allowed" in ` +
      'scripts/check-docs.js if a parent or CSS reads it.');
    process.exit(1);
  }
}
