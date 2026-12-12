const fs = require('fs');

// Читаем файл как latin1 - каждый байт становится символом U+0000-U+00FF
const latin1 = fs.readFileSync('script.js', 'latin1');

// Таблица Windows-1251 -> Unicode
const cp1251 = {};
for(let i=0;i<32;i++){cp1251[0xC0+i]=String.fromCharCode(0x0410+i);cp1251[0xE0+i]=String.fromCharCode(0x0430+i);}
cp1251[0xA8]='Ё';cp1251[0xB8]='ё';cp1251[0xA1]='Ў';cp1251[0xB1]='ў';
cp1251[0xA2]='Ђ';cp1251[0xB2]='ђ';cp1251[0xA3]='Ѓ';cp1251[0xB3]='ѓ';
cp1251[0xA4]='Є';cp1251[0xB4]='є';cp1251[0xA5]='Ѕ';cp1251[0xB5]='ѕ';
cp1251[0xA6]='І';cp1251[0xB6]='і';cp1251[0xA7]='Ї';cp1251[0xB7]='ї';
cp1251[0xA9]='Ј';cp1251[0xB9]='ј';cp1251[0xAA]='Љ';cp1251[0xBA]='љ';
cp1251[0xAB]='Њ';cp1251[0xBB]='њ';cp1251[0xAC]='Ћ';cp1251[0xBC]='ћ';
cp1251[0xAD]='Ќ';cp1251[0xBD]='ќ';cp1251[0xAF]='Џ';cp1251[0xBF]='џ';

let final = '';
for(let i=0;i<latin1.length;i++){
  const c = latin1.charCodeAt(i);
  if(c < 0x80){ final += latin1[i]; }
  else if(cp1251[c]){ final += cp1251[c]; }
  else { final += latin1[i]; }
}

fs.writeFileSync('script.js', final, 'utf8');
console.log('Converted to proper UTF-8');

// Проверка
const check = fs.readFileSync('script.js', 'utf8');
if(check.includes('Зевс')){console.log('OK: Cyrillic is readable now');}
else{console.log('First 200 chars:'); console.log(check.substring(0,200));}