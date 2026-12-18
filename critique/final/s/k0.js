localStorage.setItem('waterlillion:seen-intro','1'); const {ctx}=await import('/js/main.js'); ctx.go('home'); await new Promise(r=>setTimeout(r,400)); return 'home';
