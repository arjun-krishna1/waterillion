const st=E().state(); console.log('LOG prompt '+st.prompt.id); return E().review(st.prompt.id).slice(-3).map(x=>x.a);
