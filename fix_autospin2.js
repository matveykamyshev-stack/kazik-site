const fs = require('fs');
let code = fs.readFileSync('script.js', 'utf8');
const lines = code.split('\n');
// Line 2529 (index 2528): olSpinBtnEnd.textContent = 'СПИН';
// Line 2530 (index 2529): olSpinBtnEnd.classList.remove('stop');
// Line 2531 (index 2530): olSpinBtnEnd.classList.add('spin-btn');
// Line 2532 (index 2531):     }
// Line 2533 (index 2532):  }
const newLines = lines.slice(0, 2532); // lines 0-2531
const insert = [
  '    if (ol.auto) {',
  '      setTimeout(() => olSpin(false), 800);',
  '    }',
  '  }',
  '}'
];
const rest = lines.slice(2532); // from line 2533 (index 2532)
const finalLines = [...newLines, ...insert, ...rest.slice(1)];
code = finalLines.join('\n');
fs.writeFileSync('script.js', code, 'utf8');
console.log('Done');
