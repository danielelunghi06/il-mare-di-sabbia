()=>{const o=[];const misura=(n)=>{sim(2);for(let i=0;i<4;i++){tick(1/60);draw();}let m=0,c=0;for(let i=0;i<2;i++){tick(1/60);const p=peso();m=Math.max(m,p[1]);c=Math.max(c,p[0]);}
 let q=0;for(const w of [1,2]){casc[1].f=casc[2].f=1;if(w===1)casc[1].at=[1e9,0,0];else casc[2].sun=[0,1,0];for(let i=0;i<2;i++){tick(1/60);const p=peso();q=Math.max(q,p[1]);c=Math.max(c,p[0]);}}
 o.push([m,q,c,n]);};
let r=rng(9001);for(let k=0;k<60;k++){let x,z;do{x=(r()-.5)*1300;z=(r()-.5)*1300;}while(!propFree(x,groundAt(x,z),z)||rockIn(x,groundAt(x,z)+1,z));const t=(clock.day+clock.night)*r(),y=k%2?r()*TAU:Math.atan2(-x,-z)+(r()-.5)*.8;ora(t);foot(x,z,y);misura('caso '+k+' '+x.toFixed(0)+','+z.toFixed(0));}
o.sort((a,b)=>b[0]-a[0]);const A=o.slice(0,6);o.sort((a,b)=>b[1]-a[1]);return JSON.stringify({regime:A,picchi:o.slice(0,6),chiamate:Math.max(...o.map(v=>v[2]))});}
