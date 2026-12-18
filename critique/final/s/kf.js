const a=document.activeElement; return (a.tagName+'.'+a.className+' '+(a.textContent||a.placeholder||'').trim().slice(0,30))
