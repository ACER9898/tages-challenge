// Zeichnungen: Symbole, Flamme, Monatsbilder und Puzzleteile.
const MC=['#bfe3f2','#f7c5d5','#d9c8f0','#bcdcf8','#b3e2b4','#ffd85c','#86dcdc','#ffc47d','#ecd07a','#f9a873','#cdd3dd','#a9c8ec'];
/* Icons */
const ic=(p,w=24)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={e:ic('<path d="M4 13l5 5L20 6"/>'),o:'',lock:ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',15),cam:ic('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',20),clock:ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',18),l:ic('<path d="M15 5l-7 7 7 7"/>'),n:ic('<path d="M9 5l7 7-7 7"/>'),
 r:ic('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'),
 t:[ic('<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1.500-5 1-8z"/>'),ic('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'),ic('<path d="M4 8h5a2.500 2.500 0 115 0h5v5a2.500 2.500 0 100 5v2H4z"/>')]};
const cube=on=>`<svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">${on?'<path d="M13 1l11 6v13l-11 7L2 20V7z" fill="#5bbfe0"/><path d="M13 1l11 6-11 6L2 7z" fill="#f2fcff"/><path d="M13 13l11-6v13l-11 7z" fill="#2b93b8"/>':'<path d="M13 2l10 5.500v12L13 26 3 19.500v-12z" fill="none" stroke="#0f6485" stroke-width="1.500" stroke-dasharray="3 3"/>'}</svg>`;
const cubes=n=>`<i>${[0,1,2].map(i=>cube(i<n)).join('')}</i>`;
const flame=(n,awake)=>{const h=Math.round(58+Math.min(n,30)*1.9),[a,b,c]=awake?['#ff6b1a','#ffb02e','#ffe58a']:['#b9c3c7','#d3dadd','#e8ecee'];
 return`<svg class="flame" width="${Math.round(h*.8)}" height="${h}" viewBox="0 0 96 120" role="img" aria-label="${awake?'Flamme ist wach':'Flamme schläft'}"><path d="M50 2c4 24 40 36 40 74 0 26-18 44-42 44S6 102 6 78c0-20 12-28 15-46 10 5 15 12 16 21C46 41 52 22 50 2z" fill="${a}"/><path d="M52 40c4 16 24 24 24 46 0 18-12 30-28 30S20 104 20 88c0-12 8-18 11-28 6 3 9 8 10 13 6-8 12-20 11-33z" fill="${b}"/><ellipse cx="48" cy="102" rx="19" ry="14" fill="${c}"/>${awake?'<g fill="#17262b"><ellipse cx="38" cy="88" rx="4" ry="5.500"/><ellipse cx="60" cy="88" rx="4" ry="5.500"/></g><path d="M43 97q6 7 12 0" fill="none" stroke="#17262b" stroke-width="3" stroke-linecap="round"/>':'<path d="M32 88q5 5 10 0M55 88q5 5 10 0M46 99h5" fill="none" stroke="#56666c" stroke-width="3" stroke-linecap="round"/>'}</svg>`};
const mini=a=>`<svg class="flame" width="18" height="23" viewBox="0 0 96 120" aria-hidden="true"><path d="M50 2c4 24 40 36 40 74 0 26-18 44-42 44S6 102 6 78c0-20 12-28 15-46 10 5 15 12 16 21C46 41 52 22 50 2z" fill="${a?'#ff6b1a':'#b9c3c7'}"/></svg>`;
/* Monatsbilder (Platzhalter) */
const hill=(y,a,c)=>`<path d="M0 ${y}C70 ${y-a} 130 ${y+a*.6} 200 ${y}S310 ${y-a} 360 ${y-a*.3}V300H0z" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,P=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const fir=(x,y,h,c)=>P(`M${x} ${y-h}l${h*.3} ${h*.5}h-${h*.12}l${h*.2} ${h*.5}h-${h*.76}l${h*.2}-${h*.5}h-${h*.12}z`,c);
const tree=(x,y,r,c,k)=>P(`M${x-5} ${y}l2-${r*2}h6l2 ${r*2}z`,'#6b4a3a')+dot(x,y-r*2.1,r,c)+dot(x-r*.7,y-r*1.6,r*.7,c)+dot(x+r*.7,y-r*1.7,r*.75,k)+dot(x+r*.2,y-r*2.6,r*.6,k);
const cloud=(x,y,c='#fff')=>P(`M${x} ${y}a16 16 0 013-31 26 26 0 0148-8 20 20 0 0131 14 13 13 0 010 25z`,c);
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const boat=P('M120 218h110l-20 30h-68z','#d8432f')+P('M172 90v118h-58z','#fff')+P('M180 112v96h42z','#ffe3a3')+P('M172 86h5v134h-5z','#5b3a2c');
const ball=(x,y)=>P(`M${x-48} ${y}a48 48 0 0196 0c0 30-28 48-36 66h-24c-8-18-36-36-36-66z`,'#e8513a')+P(`M${x-18} ${y}c0-30 8-48 18-48s18 18 18 48-6 50-8 66h-20c-2-16-8-36-8-66z`,'#ffe2a0')+P(`M${x-10} ${y+76}h20v16h-20z`,'#7a4a2c');
const SC=[
 ['#8ecbe8','#e8f6fb',()=>dot(280,70,26,'#fff6d5')+P('M20 220L130 60l110 160z','#6d9fbd')+P('M130 60l36 53-20-6-16 14-18-12-20 8z','#fff')+P('M150 230L250 110l110 120z','#4f86a8')+P('M250 110l28 30-28-4-24 6z','#fff')+hill(225,24,'#f4fbff')+fir(60,250,80,'#1f5a5e')+fir(105,262,58,'#2b7072')+fir(310,258,92,'#1f5a5e')+hill(270,14,'#d5ebf5')],
 ['#f59ab5','#ffe3d6',()=>dot(180,150,58,'#fff1d9')+hill(190,34,'#d987a8')+hill(215,26,'#a95f8b')+P('M0 232h360v68H0z','#f7bccb')+P('M130 245h100v7h-100zM150 264h60v6h-60z','#fff1d9')+fir(40,245,95,'#5c3560')+fir(82,240,60,'#74457a')+fir(320,248,110,'#5c3560')],
 ['#bfe4f5','#fdf6d8',()=>dot(70,70,30,'#ffd85c')+cloud(210,90)+hill(180,30,'#a9d18a')+hill(215,22,'#7fb868')+loop(9,i=>{const x=24+i*39,y=276-(i%3)*18;return P(`M${x-2} ${y}h4v34h-4z`,'#3f7f45')+P(`M${x} ${y+6}c-22-8-18-32-12-38l12 14 12-14c6 6 10 30-12 38z`,i%2?'#8a5cc9':'#b48ae6')+dot(x,y-10,4,'#ffb02e')})],
 ['#79b8ea','#dff1fb',()=>['#ef5b4c','#ffb02e','#ffe067','#6dc47c','#4e8fe0'].map((c,i)=>`<circle cx="190" cy="230" r="${150-i*15}" fill="none" stroke="${c}" stroke-width="15"/>`).join('')+cloud(20,120)+cloud(240,100,'#eef4f8')+hill(215,24,'#8fce7d')+hill(250,18,'#58a862')+loop(8,i=>P(`M${40+i*12} ${134+i%2*16}l-5 16h5z`,'#2f7fc4'))],
 ['#a8dcf2','#fef7e0',()=>cloud(30,90)+hill(200,30,'#9ed989')+hill(235,18,'#63b566')+tree(215,250,56,'#f7a9c4','#fbc9da')+loop(16,i=>dot(14+i*23,268+(i%3)*11,4,i%2?'#fff':'#ffd85c'))+tree(60,236,24,'#4c9f58','#6cbc6f')],
 ['#ffca5f','#fff0c2',()=>dot(270,110,46,'#ff7f3f')+cloud(30,80,'#fff8e2')+P('M0 186h360v114H0z','#2fa6b5')+P('M225 196h90v6h-90zM240 212h60v5h-60z','#ffcf6a')+boat+hill(250,12,'#1d8698')+hill(276,10,'#136a7e')],
 ['#4fc3e0','#d8f5f5',()=>dot(70,64,30,'#ffe067')+P('M0 150h360v60H0z','#1f9db8')+hill(205,12,'#7fdbd8')+hill(222,12,'#ffe2a6')+P('M206 120l8-2 24 150h-8z','#8a5a3a')+P('M110 150C130 80 270 60 316 122z','#ef5b4c')+P('M160 141c6-40 30-60 48-60 26 0 52 20 62 47z','#fff')+P('M190 136c2-30 10-55 18-55 14 0 26 24 30 50z','#ef5b4c')+P('M60 262h110l14 16H46z','#2f7fc4')],
 ['#ff9c52','#ffe6b0',()=>dot(180,170,60,'#fff2c4')+hill(205,26,'#d98a3a')+hill(240,16,'#8c9a3c')+loop(5,i=>{const x=36+i*72,y=150+(i%2)*46;return P(`M${x-4} ${y}h8v150h-8z`,'#4c7a34')+loop(12,k=>`<ellipse cx="${x}" cy="${y-25}" rx="8" ry="17" fill="#ffc21f" transform="rotate(${k*30} ${x} ${y})"/>`)+dot(x,y,16,'#6b3d1f')})],
 ['#7cc4d8','#fdeec0',()=>cloud(16,100)+ball(220,90)+hill(215,26,'#c9b24c')+hill(240,20,'#a28f35')+loop(12,i=>P(`M${10+i*31} 300l${8+i%3*3}-46 6 46z`,'#e8cf6a'))],
 ['#f7b26a','#fff0cf',()=>dot(290,70,28,'#fff6da')+hill(200,30,'#c46a35')+tree(80,262,50,'#d8432f','#ef6a3a')+tree(190,248,38,'#f0902e','#ffb647')+tree(290,268,52,'#b83a2a','#e0602f')+hill(266,12,'#7d4a2a')+loop(12,i=>dot(16+i*30,276+i%3*7,4,i%2?'#ffb647':'#ef6a3a'))],
 ['#9fb0bf','#e3e6e6',()=>P('M208 82L0 40v70zM232 82l128-34v66z','#f6ecc4')+P('M0 190h360v110H0z','#6f8796')+hill(200,14,'#8ca1ae')+P('M130 262c20-50 160-60 220 0z','#3e4c56')+P('M200 100h40l12 130h-64z','#fff')+P('M197 130h46l3 28h-52zM192 186h57l3 28h-64z','#d8432f')+P('M200 70h40v30h-40z','#ffd85c')+P('M194 70l26-24 26 24z','#d8432f')+hill(268,12,'#566d7b')],
 ['#1f3f78','#6f9cd0',()=>loop(22,i=>dot(i*53%360,14+i*37%150,2+i%2,'#fff'))+dot(292,58,24,'#fff3cf')+hill(210,30,'#b8d3ef')+fir(50,244,110,'#143b52')+fir(320,248,96,'#143b52')+P('M125 175h110v80H125z','#8a4a35')+P('M108 180l72-62 72 62z','#fff')+P('M142 195h28v26h-28zM192 195h28v26h-28z','#ffd15c')+P('M170 230h22v25h-22z','#4e2a20')+hill(258,12,'#eef6ff')]];
let uid=0;
const scene=(m,src)=>{if(src)return`<image href="${src}" width="360" height="300" preserveAspectRatio="xMidYMid slice"/>`;const id='g'+uid++,[a,b,f]=SC[m];return`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".8" stop-color="${b}"/></linearGradient><path d="M0 0h360v300H0z" fill="url(#${id})"/>${f()}`};
/* Puzzle: ein Teil pro Tag */
const PC={};
const pieces=n=>{if(PC[n])return PC[n];const R=5,q=Math.floor(n/R),x=n%R,rows=Array.from({length:R},(_,r)=>q+(r>=R-x?1:0)),H=300/R,out=[];
 const tab=(px,py,ux,uy,nx,ny)=>{const p=(a,b)=>(px+ux*a+nx*b).toFixed(1)+' '+(py+uy*a+ny*b).toFixed(1);return`L${p(-7,0)}C${p(-4,5)} ${p(-12,7)} ${p(-11,13)}C${p(-10,22)} ${p(10,22)} ${p(11,13)}C${p(12,7)} ${p(4,5)} ${p(7,0)}`};
 const hz=rows.slice(1).map((c,r)=>{const u=rows[r];return Array.from({length:c},(_,i)=>{let best=[0,0];for(let k=0;k<u;k++){const a=Math.max(i/c,k/u),b=Math.min((i+1)/c,(k+1)/u);if(b-a>best[1]-best[0]+1e-6)best=[a,b]}return{x:(best[0]+best[1])*180,s:(i+r)%2?1:-1}})});
 rows.forEach((c,r)=>{const w=360/c,y=r*H;for(let i=0;i<c;i++){const a=i*w,b=a+w;let d=`M${a} ${y}`;
  if(r)hz[r-1].filter(t=>t.x>a&&t.x<b).forEach(t=>d+=tab(t.x,y,1,0,0,t.s));d+=`L${b} ${y}`;
  if(i<c-1)d+=tab(b,y+H/2,0,1,(i+r)%2?1:-1,0);d+=`L${b} ${y+H}`;
  if(r<R-1)hz[r].filter(t=>t.x>a&&t.x<b).reverse().forEach(t=>d+=tab(t.x,y+H,-1,0,0,t.s));d+=`L${a} ${y+H}`;
  if(i)d+=tab(a,y+H/2,0,-1,(i-1+r)%2?1:-1,0);out.push({d:d+'Z',x:a+w/2,y:y+H/2})}});
 return PC[n]=out};
const nextId=()=>'c'+uid++;
export{MC,I,cubes,flame,mini,scene,pieces,nextId};
