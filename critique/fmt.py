import sys,json
t=sys.stdin.read()
try:
  s=t[t.index('[\n'):t.rindex(']')+1]; d=json.loads(s)
except Exception as e:
  print(t); sys.exit()
for r in d:
  if 'tries' in r:
    print(r['q'],r['id'])
    for x in r['tries']: print('   ',x['text'],'->', ('OK '+x['ans']+' T'+str(x['tier'])+' | '+str(x['fact'])+' | deeper '+str(x['deeper'])+' | new '+str(x.get('newFind'))) if x['ok'] else ('NO: '+str(x['said'])))
    if 'timeout' in r: print('   TIMEOUT', r['timeout'])
  else: print(r)
print(t[t.rindex(']')+1:])
