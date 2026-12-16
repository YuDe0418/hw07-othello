'use strict';
const Othello=(()=>{
 const dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
 const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8, pos=(r,c)=>r*8+c;
 function start(){const b=Array(64).fill(0);b[27]=b[36]=-1;b[28]=b[35]=1;return b}
 function flips(b,i,p){
  if(!Number.isInteger(i)||i<0||i>=64||b[i])return [];
  const result=[], row=i>>3,col=i%8;
  for(const [dr,dc] of dirs){let r=row+dr,c=col+dc,path=[];
   while(inside(r,c)&&b[pos(r,c)]===-p){path.push(pos(r,c));r+=dr;c+=dc}
   if(inside(r,c)&&b[pos(r,c)]===p)result.push(...path)
  }return result
 }
 function legal(b,p){return b.flatMap((_,i)=>{const f=flips(b,i,p);return f.length?[{i,f}]:[]})}
 function play(b,m,p){const n=b.slice();n[m.i]=p;for(const i of m.f)n[i]=p;return n}
 function score(b){return [b.filter(x=>x===1).length,b.filter(x=>x===-1).length]}
 function turn(b,p){return legal(b,-p).length?-p:legal(b,p).length?p:0}
 const weight=[100,-25,8,6,6,8,-25,100,-25,-38,-2,-2,-2,-2,-38,-25,8,-2,5,2,2,5,-2,8,6,-2,2,1,1,2,-2,6,6,-2,2,1,1,2,-2,6,8,-2,5,2,2,5,-2,8,-25,-38,-2,-2,-2,-2,-38,-25,100,-25,8,6,6,8,-25,100];
 function evalFor(b,p){const moves=legal(b,p).length,opp=legal(b,-p).length;let n=0;for(let i=0;i<64;i++)n+=b[i]*p*weight[i];const [x,y]=score(b);
 if(!moves&&!opp)return Math.sign((x-y)*p)*5000+(x-y)*p;
 return n+5*(moves-opp)+(b.includes(0)?0:(x-y)*p)}
 function pick(b,p,level){
  const ms=legal(b,p); if(!ms.length)return null;
  if(level==='easy')return ms[Math.floor(Math.random()*ms.length)];
  let best=ms[0],value=-Infinity;
  for(const m of ms){const next=play(b,m,p),reply=legal(next,-p);let v=evalFor(next,p);
   if(level==='hard'&&reply.length)v=Math.min(...reply.map(r=>evalFor(play(next,r,-p),p)));
   if(v>value){best=m;value=v}
  }return best
 }
 return {start,flips,legal,play,score,turn,pick}
})();
if(typeof module==='object')module.exports=Othello;
