// The stylesheet reserves the keyboard's proportions before app.js runs, so it writes out the model
// layout's ratio (a .css file can't import an ES module). This keeps the two from drifting.
import { readFileSync } from 'node:fs';
const { LAYOUT_WIDTH, LAYOUT_HEIGHT } = await import(new URL('../src/model.js', import.meta.url).href);
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

let failures = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); if (!ok) failures++; };

// The .board rule itself, not .board-wrap or .board.is-empty.
const rule = css.match(/(?:^|\n)\.board\s*\{([^}]*)\}/)?.[1] ?? '';
const ratio = rule.match(/aspect-ratio\s*:\s*([^;]+);/)?.[1]?.replace(/\s+/g, ' ').trim();
const expected = `${LAYOUT_WIDTH} / ${LAYOUT_HEIGHT}`;
check('.board sets an aspect ratio in styles.css', !!ratio);
check('it is the model layout’s proportions', ratio === expected, `${ratio ?? 'none'} in styles.css, ${expected} from the model`);

// Every other layout-shaped box (.pt-thumb, the pattern editor's thumbnail) must match the model too.
// aspect-ratio: 1 (the knob, swatches) isn't a w / h literal, so it's left out.
const pairs = [...css.matchAll(/aspect-ratio\s*:\s*(\d+)\s*\/\s*(\d+)/g)].map(m => `${m[1]} / ${m[2]}`);
check('there is more than one layout ratio to keep in step', pairs.length > 1, pairs.join(', '));
const wrong = pairs.filter(p => p !== expected);
check('every w / h aspect ratio is the model layout’s', wrong.length === 0 && pairs.length > 1, wrong.length ? `${wrong.join(', ')} should be ${expected}` : `${pairs.length} matched`);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exitCode = failures ? 1 : 0;
