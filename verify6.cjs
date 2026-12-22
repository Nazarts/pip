const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const saved=JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/training/learner.json','utf8'));
const core=fs.readFileSync(__dirname+'/learner6.js','utf8');
const ctx=vm.createContext({});
vm.runInContext(core,ctx);
const m=ctx.blank6();
assert.throws(()=>ctx.investigate6(m));
assert.throws(()=>ctx.infer6(m,7,9));
for(const {views,label} of saved.comparisons)ctx.observeComparison6(m,views,label);
for(const [id,rows] of saved.actions.entries())for(const r of rows)ctx.observeAction6(m,id,r.map(x=>[x]));
assert.throws(()=>ctx.infer6(m,7,9));
ctx.investigate6(m);
let before=0,all=0,mixed=0;
for(let n=0;n<=36;n++)for(let x=0;x<=36;x++){
 assert.equal(ctx.infer6(m,x,n).value,x*n);before++;
}
ctx.optimize6(m);
assert.deepEqual(JSON.parse(JSON.stringify(m)),saved);
for(let n=0;n<=128;n++)for(let x=0;x<=128;x++){
 const r=ctx.infer6(m,x,n);
 assert.equal(r.value,n*x);assert(r.steps.length<=r.plain);all++;
}
for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++){
 const r=ctx.inferList6(m,[a,b,c]);
 assert.equal(r.value,a+b+c);
 assert.equal(r.used,a===b&&b===c);if(!r.used)mixed++;
}
// A counterexample should reject the shortcut, and corrupt teacher evidence
// must never silently install an inconsistent movement.
assert.throws(()=>ctx.observeAction6(m,0,[[2],[1],[8]]));
assert.throws(()=>ctx.infer6(m,-1,2));
assert.throws(()=>ctx.infer6(m,4,129));
const swapped=ctx.blank6();
for(const r of saved.comparisons)ctx.observeComparison6(swapped,r.views,r.label);
for(const [i,rows] of saved.actions.slice().reverse().entries())for(const r of rows)ctx.observeAction6(swapped,i,r.map(x=>[x]));
ctx.investigate6(swapped);
assert.equal(swapped.study.id,1);assert.equal(ctx.infer6(swapped,7,13).value,91);
const negative=ctx.blank6();
negative.programs=[m.programs[1],m.programs[1]];
assert.throws(()=>ctx.investigate6(negative),/No action/);
console.log(JSON.stringify({unoptimized_0_to_36:before,optimized_0_to_128:all,mixed_triples_fallback:mixed,swapped_action_order:true,withdrawal_only_refused:true,example:ctx.infer6(m,3,8)}));
