await snap('p1-00-intro');
const b=[...document.querySelectorAll('button')].find(b=>/Got it/.test(b.textContent)); b.click(); await sleep(800);
await snap('p1-01-q1');
return document.activeElement && document.activeElement.className;
