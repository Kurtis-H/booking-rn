// Prove each planted bug is caught by the tests written for it: run Jest with the bug
// switched on, and require that exactly those tests fail and every other test passes.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';

const EXPECTED = {
  'price-truncated': ['prices shows dollars and cents', 'prices adds prices in whole cents, so the total is exact', 'an event keeps a running total of the picked seats'],
  'seat-limit': ['picking seats allows at most 4 seats', 'an event stops at four seats'],
  'search-case': ['search matches the name or the venue, ignoring case and surrounding spaces', 'the event list filters as you type'],
  'sold-out-bookable': ['sold out a sold-out event cannot be booked', 'the event list marks a sold-out event, and it cannot be opened'],
  'timecode-rounds': ['timecode shows minutes, seconds and milliseconds', 'timecode adds hours for a long game', "the film room shows a game's clips with exact timecodes and frame counts"],
};

let failures = 0;
console.log('| Bug | Result |');
console.log('|---|---|');
for (const [bug, expected] of Object.entries(EXPECTED)) {
  const out = `/tmp/jest-${bug}.json`;
  rmSync(out, { force: true });
  spawnSync('npx', ['jest', '--json', `--outputFile=${out}`, '--silent'], {
    env: { ...process.env, EXPO_PUBLIC_BUGS: bug },
    stdio: 'ignore',
  });
  const report = JSON.parse(readFileSync(out, 'utf8'));
  const results = report.testResults.flatMap((file) => file.assertionResults);
  const failed = results.filter((t) => t.status === 'failed').map((t) => t.fullName).sort();
  const want = [...expected].sort();
  if (JSON.stringify(failed) === JSON.stringify(want)) {
    console.log(`| \`${bug}\` | caught by ${failed.length} tests; the other ${results.length - failed.length} passed |`);
  } else {
    failures++;
    console.log(`| \`${bug}\` | **${failed.length ? 'wrong tests failed' : 'missed'}** |`);
    console.error(`  expected: ${JSON.stringify(want)}\n  failed:   ${JSON.stringify(failed)}`);
  }
}
process.exit(failures ? 1 : 0);
