()=>{begin();game.calm=true;if(game.poi)game.poi.length=0;const o=[];
 for(const it of items){let m=9,ok=0;for(let k=0;k<16;k++){const a=k*TAU/16,x=it.p[0]+Math.cos(a)*3.2,z=it.p[2]+Math.sin(a)*3.2,s=surfAt(x,it.p[1]-.4,z,.4);foot(x,z,0,s.y);hero.pos.y=s.y;camS.yaw=Math.atan2(it.p[0]-x,it.p[2]-z);inp.my=1;
   for(let j=0;j<70;j++){inp.lookT=game.t;tick(1/60);if(hero.ground){const d=Math.hypot(it.p[0]-hero.pos.x,it.p[1]-hero.pos.y-1,it.p[2]-hero.pos.z);m=Math.min(m,d);if($('stu').style.display==='flex')ok++;}}}
  o.push([it.t,it.id||'',it.b?it.b.d.f:'grotta','minima',m.toFixed(2),ok>40?'ok':'NO '+ok].join(' '));}
 return o;}
