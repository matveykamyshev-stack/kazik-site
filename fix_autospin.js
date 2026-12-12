const fs = require('fs');
let code = fs.readFileSync('script.js', 'utf8');
const old = "      olSpinBtnEnd.textContent = 'СПИН';\n      olSpinBtnEnd.classList.remove('stop');\n      olSpinBtnEnd.classList.add('spin-btn');\n    }\n  }\n}";
const newStr = "      olSpinBtnEnd.textContent = 'СПИН';\n      olSpinBtnEnd.classList.remove('stop');\n      olSpinBtnEnd.classList.add('spin-btn');\n    }\n    if (ol.auto) {\n      setTimeout(() => olSpin(false), 800);\n    }\n  }\n}";
if (code.includes(old)) {
  code = code.replace(old, newStr);
  fs.writeFileSync('script.js', code, 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Pattern not found, trying alternative...');
  // Try just the textContent line
  const old2 = "      olSpinBtnEnd.textContent = 'СПИН';";
  const new2 = "      olSpinBtnEnd.textContent = 'СПИН';\n      if (ol.auto) {\n        setTimeout(() => olSpin(false), 800);\n      };\n      olSpinBtnEnd.classList.remove('stop');\n      olSpinBtnEnd.classList.add('spin-btn');";
  if (code.includes(old2)) {
    code = code.replace(old2, new2);
    fs.writeFileSync('script.js', code, 'utf8');
    console.log('Replaced with alternative pattern');
  } else {
    console.log('Alternative pattern also not found');
    console.log('Searching for textContent line...');
    const lines = code.split('\n');
    lines.forEach((line, i) => {
      if (line.includes('olSpinBtnEnd.textContent')) {
        console.log('Line ' + (i+1) + ': ' + line);
      }
    });
  }
}
