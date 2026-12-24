const src=require('fs').readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];
const run=new Function('app','document','location',src+';return {R,ITEMS,POOL,diagnose,isTrap,st:()=>S}');
for(const rule of ['true','whole','zero','short','flip','money'])for(const hash of ['','#control']){
 const f={},app={querySelector:()=>({})};
 const g=run(app,{getElementById:i=>f[i]},{hash});
 const go=(a,v)=>app.onclick({target:{closest:()=>({dataset:{a,v}})}});
 go('go');g.ITEMS.forEach(([a,b])=>go('pick',g.R[rule][1](a,b)??0));go('c1','75');
 const d=g.diagnose(g.st().ans);
 if(g.st().st==='ghost'){go('trap');const n=[];for(let i=1;i<1000;i++)n.push(String(i).replace(/0+$/,''),'0'+i);
  outer:for(const a of n)for(const b of n){if(g.st().st!=='trap')break outer;if(a.length<5&&b.length<5&&g.isTrap(rule,a,b)){f.a={value:'0.'+a};f.b={value:'0.'+b};go('set')}}
  f.w={value:'Compare tenths first, then hundredths.'};go('why')}
 if(g.st().st==='answers'){go('next');f.w={value:'Compare tenths first, then hundredths.'};go('why');if(g.st().st!=='transfer')throw 'control stuck'}
 for(let i=0;i<4;i++)go('t',0);go('c2','50');
 console.log(rule,hash,d,g.st().st,g.POOL.filter(([a,b])=>g.R[rule][1](a,b)===g.R.true[1](a,b)).length)}
