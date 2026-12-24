/* Рейв-рушій: 1) звуки, синтезовані з нуля; 2) мелодії колядок; 3) стилі; 4) складання треку з подій */
function bank(){
  const SR=44100,TAU=Math.PI*2,o={};let sd=7;const R=()=>((sd=(sd*16807)%2147483647)/1073741823.5)-1;
  const mk=(len,f)=>{const n=len*SR|0,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i/SR,i);return a};
  const norm=(a,p=.9)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=p/m;const f=Math.min(400,a.length>>2);for(let i=0;i<f;i++)a[a.length-1-i]*=i/f;return a};
  const svf=(a,fc,q,out)=>{let l=0,b=0;for(let i=0;i<a.length;i++){const f=2*Math.sin(Math.PI*Math.min(.16,(typeof fc==='function'?fc(i/SR):fc)/SR));for(let k=0;k<2;k++){const h=a[i]-l-b/q;b+=f*h*.5;l+=f*b*.5;if(k)a[i]=out==='h'?h:out==='b'?b/q:l}}return a};
  const saw=(p,d)=>{let v=2*p-1;if(p<d){const x=p/d;v-=x+x-x*x-1}else if(p>1-d){const x=(p-1)/d;v-=x*x+x+x+1}return v};
  const saws=(len,f,det,vib)=>{const ph=det.map(()=>(R()+1)/2),out=new Float32Array(len*SR|0);det.forEach((dt,j)=>{const f0=f*2**(dt/12),d0=f0/SR;let p=ph[j];for(let i=0;i<out.length;i++){const d=vib?d0*vib(i/SR):d0;p+=d;if(p>=1)p-=1;out[i]+=saw(p,d)}});return out};
  const env=(a,at,dec,sus)=>{for(let i=0;i<a.length;i++){const t=i/SR;a[i]*=Math.min(1,t/at)*(sus+(1-sus)*Math.exp(-t*dec))}return a};
  const kick=(len,f0,f1,k,dec,dr,ck)=>{let p=0;return norm(mk(len,t=>{p+=(f0+f1*Math.exp(-t*k))/SR;return Math.tanh((Math.sin(p*TAU)*Math.exp(-t*dec)+ck*R()*Math.exp(-t*420))*dr)}),.98)};
  o.kT=kick(.42,46,210,34,5.2,4.2,.5);o.kH=kick(.4,49,160,42,7,1.5,.3);o.kE=kick(.36,52,260,46,7.5,2.4,.5);o.kD=kick(.26,58,220,55,12,2,.6);
  const nz=len=>mk(len,()=>R());
  o.clap=norm(svf(mk(.28,t=>{let e=0;for(const d of[0,.011,.023])if(t>=d)e=Math.max(e,Math.exp(-(t-d)*170));if(t>.03)e=Math.max(e,.85*Math.exp(-(t-.03)*19));return R()*e}),1500,1.4,'b'),.8);
  o.snare=norm(mk(.26,t=>R()*.75*Math.exp(-t*19)+Math.sin(TAU*(190*t+18*(1-Math.exp(-t*40))/40*8))*Math.exp(-t*24)),.85);
  o.hc=norm(svf(mk(.07,t=>R()*Math.exp(-t*75)),7600,.8,'h'),.5);o.ho=norm(svf(mk(.24,t=>R()*Math.exp(-t*15)),7000,.8,'h'),.5);
  o.sh=norm(svf(mk(.09,t=>R()*Math.min(1,t/.02)*Math.exp(-t*42)),5600,1,'b'),.5);
  o.tamb=norm(mk(.22,t=>{let v=0;for(const f of[5230,6110,7340,8450,9120])v+=Math.sin(TAU*f*t+f)*Math.exp(-t*(16+f/900));return v*.22*(1+.8*Math.sin(TAU*31*t))+R()*.35*Math.exp(-t*60)}),.6);
  o.crash=norm(svf(mk(2,t=>R()*Math.exp(-t*2.3)),4300,.7,'h'),.6);
  o.rise=norm(svf(mk(4,t=>R()*(.05+(t/4)**1.7)),t=>500+6200*(t/4)**2,2.4,'b'),.7);
  o.boom=norm(mk(1.5,t=>Math.sin(TAU*(38*t+9*(1-Math.exp(-t*7))))*Math.exp(-t*2.4)),.9);
  /* басові, база C2 (36) */
  const C2=65.406,C4=261.626;
  o.bass=norm(env(svf(saws(.7,C2,[-.06,.05]),t=>180+1900*Math.exp(-t*14),1.6,'l'),.003,3,.4),.85);
  o.reese=norm(env((()=>{const a=svf(saws(3,C2,[-.17,0,.16]),t=>520+320*Math.sin(TAU*.9*t),1.5,'l');for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*.9)+.55*Math.sin(TAU*C2*i/SR);return a})(),.008,.4,.8),.85);
  o.donk=norm(mk(.34,t=>{const f=C2*2;return Math.tanh(1.6*Math.sin(TAU*f*t+4.6*Math.exp(-t*34)*Math.sin(TAU*f*2*t))*Math.exp(-t*10)+.5*Math.sin(TAU*C2*t)*Math.exp(-t*8))}),.9);
  /* дримба: гострий імпульс крізь рухому форманту рота */
  const dry=(a,b)=>norm(env(svf(mk(.36,t=>{const p=(C2*t)%1;return (p<.08?1:-.087)+.12*R()*Math.exp(-t*90)}),t=>a+(b-a)*Math.min(1,t/.2),7,'b'),.002,6,.1),.85);
  o.dr1=dry(560,1900);o.dr2=dry(2100,700);
  /* мелодійні, база C4 (60) */
  o.ssaw=norm(env(svf(saws(2.6,C4,[-.19,-.11,-.05,0,.05,.12,.2]),6800,.8,'l'),.006,.7,.75),.8);
  o.pluck=norm(env(svf(saws(.55,C4,[-.05,.06]),t=>350+5200*Math.exp(-t*17),1.8,'l'),.002,7,.02),.8);
  o.tsym=norm(mk(2.4,t=>{let v=0;for(let k=1;k<11;k++){const f=C4*k*(1+.00035*k*k),a=Math.abs(Math.sin(k*Math.PI/7.3))/k**.95*Math.exp(-t*(1.5+.75*k));v+=a*(Math.sin(TAU*f*t)+Math.sin(TAU*f*1.0022*t+k))}return v+.5*R()*Math.exp(-t*380)}),.85);
  o.tremb=(()=>{let p=0;return norm(mk(2.6,t=>{p+=C4*(1-.035*Math.exp(-t*26))*(1+.0042*Math.min(1,t*2)*Math.sin(TAU*5.4*t))/SR;let v=0;for(let k=1;k<13;k++)v+=Math.sin(TAU*p*k)*k**-.72*Math.min(1,t/(.018+.0065*k))*(k>5?.75:1);return Math.tanh(v*.55)*(.82+.18*Math.exp(-t*6))}),.85)})();
  o.sop=(()=>{let p=0,n=0;return norm(mk(2.6,t=>{p+=C4*(1+.03*Math.exp(-t*60))*(1+.005*Math.min(1,t*1.6)*Math.sin(TAU*5.1*t))/SR;n+=.22*(R()-n);const e=Math.min(1,t/.035);return e*(Math.sin(TAU*p)+.32*Math.sin(TAU*p*2)+.1*Math.sin(TAU*p*3)+n*(.16+.7*Math.exp(-t*34)))}),.8)})();
  o.bell=norm(mk(2.2,t=>Math.sin(TAU*C4*2*t+2.1*Math.exp(-t*3.4)*Math.sin(TAU*C4*7*t))*Math.exp(-t*3)+.4*Math.sin(TAU*C4*4*t)*Math.exp(-t*5)),.7);
  o.piano=norm(mk(1.5,t=>{let v=0;for(let k=1;k<15;k++)v+=Math.sin(TAU*C4*k*(1+.0002*k*k)*t)*k**-.9*Math.exp(-t*(2.2+.6*k));return v+.25*R()*Math.exp(-t*300)}),.8);
  o.choir=(()=>{const s=saws(4,C4,[-.13,-.05,.04,.12],t=>1+.004*Math.sin(TAU*4.7*t)),a=svf(s.slice(),730,5,'b'),b=svf(s.slice(),1120,6,'b'),c=svf(s.slice(),2500,7,'b');for(let i=0;i<s.length;i++)a[i]=a[i]+.6*b[i]+.32*c[i]+.05*s[i];return norm(env(a,.14,.2,.9),.75)})();
  for(const c of['irL','irR'])o[c]=mk(1.9,t=>R()*Math.exp(-t*3.6)*Math.min(1,t/.004)*.5);
  return o;
}

/* ===== мелодії: нота, октава, тривалість у чвертках; | розділяє рядки тексту ===== */
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const mel=s=>s.trim().split(/\s+/).map(x=>{const m=/^([A-G]|r)([#b]?)(\d?)\/([\d.]+)$/.exec(x);return{m:m[1]==='r'?null:12*(+m[3]+1)+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0),d:+m[4]}});
/* акорд: бас:голоси/тривалість */
const CH={Em:'E G B',G:'G B D',D:'D F# A',B:'B D# F#',Am:'A C E',E:'E G# B',C:'C E G',Dm:'D F A',F:'F A C',Bb:'Bb D F',A:'A C# E',Gm:'G Bb D',Eb:'Eb G Bb',Cm:'C Eb G',GF:'F Bb D',GD:'D G Bb',CE:'Eb G C',D7:'D F# C'};
const pc=n=>NOTE[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0);
const har=s=>s.trim().split(/\s+/).map(x=>{const[a,d]=x.split('/');const v=CH[a].split(' ').map(pc);return{r:(v[0]+12)%12,v:v.map(p=>60+(p+12)%12),d:+d}});
const L=(a,h,b)=>({n:mel(a),h:har(h),b:b?mel(b):null});
const DB='F#4/.5 G4/.5 A4/.5 F#4/.5 G4/.5 F#4/.5 E4/.5 D#4/.5',DA='A4/.5 B4/.5 C5/.5 A4/.5 B4/.5 A4/.5 G4/.5 F#4/.5';
const M='Bb4/1 A4/.5 Bb4/.5 G4/1',M2=M+' '+M,D3='D5/1 C5/.5 D5/.5 Bb4/1';
const S_=(l,e,rep)=>({l,e,rep:rep||1});
const TUNES={
 'dobryi-vechir':{q:122,st:'tek',ln:{
   a:L('E4/.5 E4/.5 D4/.5 D4/.5 G4/.5 F#4/.25 E4/.25 D4/1','Em/2 G/2'),
   b:L(DA,'D/2 Em/1 B/1',DB),
   c:L('G4/1 A4/1 B4/2 '+DA,'Em/1 D/1 G/2 D/2 Em/1 B/1','E4/1 F#4/1 G4/2 '+DB),
   d:L('G4/1 A4/1 B4/2 A4/.5 G4/.5 F#4/1 G4/2','Em/1 D/1 G/2 B/2 Em/2','E4/1 F#4/1 G4/2 F#4/.5 E4/.5 D#4/1 E4/2')},
   s:[0,1,2,3,4,5,6].flatMap(i=>[S_('ab',i===4?'brk':.55),S_('cd',1)])},
 'nova-radist':{q:78,st:'trance',ln:{
   a:L('A4/.5 A4/.5 A4/.5 C5/.5 B4/.5 A4/.5 G#4/1 A4/2','Am/3 E/1 Am/2','C4/.5 C4/.5 C4/.5 E4/.5 D4/.5 C4/.5 B3/1 C4/2'),
   b:L('C5/.5 C5/.5 C5/.5 B4/.25 C5/.25 D5/.5 C5/.5 B4/1 C5/2','C/3 G/1 C/2','E4/.5 E4/.5 E4/.5 D4/.25 E4/.25 F4/.5 E4/.5 D4/1 E4/2'),
   c:L('C5/.5 C5/.5 C5/1 B4/.5 D5/.5 C5/.25 B4/.25 A4/.25 G#4/.25 A4/1 G#4/1','C/2 G/1 Am/2 E/1','E4/.5 E4/.5 E4/1 D4/.5 G4/.5 E4/1 E4/1 E4/1'),
   d:L('C5/.5 C5/.5 D5/.5 C5/.5 B4/.5 A4/.5 G#4/1 A4/2','Am/1 F/1 Dm/1 E/1 Am/2','E4/.5 E4/.5 F4/.5 F4/.5 F4/.5 F4/.5 D4/1 C4/2')},
   s:[S_('abcd',.55),S_('abcd',.7),S_('abcd','brk'),S_('abcd',1),S_('abcd',1)]},
 'nebo-i-zemlia':{q:118,st:'house',ln:(()=>{const a1='F4/1 F4/.5 E4/.5 F4/.5 G4/.5 A4/1 A4/.5 G4/.5 A4/.5 Bb4/.5',a2='C5/1 D5/.5 C5/.5 Bb4/.5 A4/.5 G4/1',h2='F/1 Bb/1 F/1 C/1 F/2';return{
   a:L(a1+' '+a2+' A4/2','F/6 '+h2),b:L(a1+' '+a2+' F4/2','F/6 '+h2),x:L(a1,'F/6'),y:L(a2+' F4/2',h2),
   c:L('D5/1 D5/.5 D5/.5 C5/.17 D5/.16 C5/.17 Bb4/.5 A4/1 A4/.5 A4/.5 G4/.17 A4/.16 Bb4/.17 G4/.5','Bb/3 F/2 C/1'),
   d:L('G4/.5 G4/.5 G4/.5 C5/.5 Bb4/.5 A4/.5 G4/.5 F4/.5 E4/.5 D4/.5 E4/.5 C4/.5','C/2 F/1 C/3'),
   e:L('F4/1 F4/.5 E4/.5 F4/.5 G4/.5 A4/.75 A4/.25 A4/.5 G4/.5 A4/.5 Bb4/.5','F/6'),
   f:L('C5/.5 D5/.5 C5/.5 Bb4/.5 A4/.5 A4/.5 G4/1 F4/2',h2)}})(),
   s:['ab','ab','axy','ab','ab','ab','axy'].flatMap((l,i)=>[S_(l,i===4?'brk':.55),S_('cdef',1,2)])},
 'boh-sia-rozhdaie':{q:134,st:'euro',ln:{
   a:L('A4/1 A4/1 A4/1 B4/.5 A4/.5 G4/2 A4/2 F#4/1 F#4/1 A4/1 F#4/1 E4/2 E4/2','D/4 G/2 A/2 D/4 A/4'),
   c:L('F#4/1 F#4/1 F#4/1 F#4/1 G4/1 G4/1 G4/1 r/1','D/4 G/4'),d:L('E4/1 E4/1 E4/1 E4/1 F#4/1 F#4/1 F#4/1 r/1','A/4 D/4'),
   e:L('F#4/1 G4/1 A4/1 B4/1 A4/1 G#4/1 A4/1 G4/1','D/2 G/2 A/4'),
   f:L('F#4/2 E4/2 F#4/2 G4/2 A4/1 B4/1 A4/1 G4/1 F#4/4','D/2 A/2 D/2 G/2 D/2 A/2 D/4')},
   s:[0,1,2,3,4,5].flatMap(i=>[S_('aa',i===2?'brk':.55),S_('cdcdeef',1)])},
 'shchedryk':{q:168,st:'dnb',ln:{
   a:L(M2,'Gm/6'),b:L(M2,'Gm/3 GF/3'),c:L(M2,'Eb/3 GD/3'),g:L(M2,'CE/3 Gm/3'),h:L(M2,'Cm/3 Gm/3'),
   d:L(D3+' '+D3,'Gm/3 C/3',M2),e:L(D3+' '+D3,'Gm/6',M2),
   D:L('G5/1 G5/.5 G5/.5 F5/.5 Eb5/.5 D5/1 D5/.5 D5/.5 C5/.5 Bb4/.5','Gm/1 Cm/2 Gm/3','G4/1 G4/.5 G4/.5 G4/1 G4/1 G4/.5 G4/.5 G4/1'),
   E:L('C5/1 C5/.5 C5/.5 D5/.5 C5/.5 G4/1 G4/.5 G4/.5 G4/1','Cm/3 Gm/3'),
   r:L('D4/.5 E4/.5 F#4/.5 G4/.5 A4/.5 Bb4/.5 C5/.5 D5/.5 C5/1 Bb4/1 D4/.5 E4/.5 F#4/.5 G4/.5 A4/.5 Bb4/.5 C5/.5 D5/.5 C5/1 Bb4/1','D/3 D7/3 D/3 D7/2 Gm/1',M2+' '+M2),
   s:L(M2,'GF/3 Eb/3'),t:L(M2,'GD/3 Cm/3'),z:L(M+' '+D3,'Gm/6')},
   s:[S_('aabc',.45),S_('bcgh',.75),S_('de',1),S_('DE',1),S_('rst','brk'),S_('az',1)],dom:[0,1,2,2,3,4]}
};

/* ===== стилі ===== */
const STY={
 tek:{uk:'Гуцульське техно',en:'Hutsul techno',bpm:132,lead:['tremb'],top:['tremb','ssaw'],duck:.3,
  f(n,c,add){const q=n%4;if(!q)add('kT',0,.95,0,{k:1,v:.3});if(q===2)add('ho',0,.34,0,{v:.5});if(q%2)add('hc',0,.16,0,{v:.8});if(n%8===4)add('clap',0,.42,0,{v:.6});
   add('tamb',0,[.1,.05,.2,.08][q],0,{v:.2});const p=[1,0,0,2,0,0,1,0,2,0,1,0,0,2,0,1][n%16];if(p)add('dr'+p,1,.5,c.r,{d:.9,v:.2});
   if(q)add('bass',1,q===2?.6:.38,c.r,{d:.8,v:.5});if([3,6,11,14].includes(n%16))c.v.forEach(m=>add('pluck',2,.17,m-60,{v:.9}))}},
 trance:{uk:'Транс',en:'Trance',bpm:138,lead:['sop'],top:['ssaw','bell'],duck:.25,
  f(n,c,add){const q=n%4;if(!q)add('kH',0,.95,0,{k:1,v:.55});if(q)add('bass',1,.55,c.r,{d:.85,v:.55});if(q===2)add('ho',0,.34,0,{v:.65});if(n%8===4)add('clap',0,.38,0,{v:.65});if(q%2)add('hc',0,.12,0,{v:.8});
   const s=[0,1,2,3,2,1][n%6];add('pluck',2,.2,(s===3?c.v[0]+12:c.v[s])-60,{v:.3,x:1})},
  pad(c,add){c.v.forEach(m=>{add('choir',2,.17,m-60,{d:c.d,v:0});add('ssaw',2,.07,m-60,{d:c.d,v:.8})})}},
 house:{uk:'Хаус',en:'House',bpm:122,lead:['tsym'],top:['tsym','bell'],duck:.4,
  f(n,c,add){const q=n%4;if(!q)add('kH',0,.95,0,{k:1,v:.3});if(n%8===4)add('clap',0,.5,0,{v:.45});if(q===2)add('ho',0,.38,0,{v:.45});add('sh',0,[.1,.05,.14,.08][q],0,{v:.3});if(q===2)add('tamb',0,.16,0,{v:.7});
   const b=[0,0,1,1,0,0,1,2][n%8];if(b)add('bass',1,.62,c.r+(b===2?12:0),{d:b===2?.7:1.1,v:.4});if([0,3,6,10,13].includes(n%16))c.v.forEach(m=>add('piano',2,.2,m-60,{d:1.4,v:.35}));if(n%16===0)add('bass',1,.4,c.r,{d:1,v:.4})},
  pad(c,add){c.v.forEach(m=>add('choir',2,.09,m-60,{d:c.d,v:.9}))}},
 euro:{uk:'Євроденс',en:'Eurodance',bpm:142,lead:['tsym'],top:['ssaw','tsym'],duck:.35,
  f(n,c,add){const q=n%4;if(!q)add('kE',0,.95,0,{k:1,v:.3});if(q===2){add('donk',1,.85,c.r,{d:1.2,v:.3});add('ho',0,.36,0,{v:.5})}if(n%8===7)add('donk',1,.5,c.r+7,{d:.8,v:.7});if(n%8===4)add('clap',0,.5,0,{v:.5});if(q%2)add('hc',0,.15,0,{v:.6});
   if(q===2)c.v.forEach(m=>add('pluck',2,.2,m-48,{v:.5}));if(q===0||q===3)add('pluck',2,.12,c.v[n%3]-48,{v:.9})}},
 dnb:{uk:'Драм-н-бейс',en:'Drum and bass',bpm:172,lead:['tsym'],top:['tsym','ssaw'],duck:.55,half:1,
  f(n,c,add){const s=n%16;if(s===0||s===10)add('kD',0,.95,0,{k:1,v:.3});if(s===4||s===12)add('snare',0,.75,0,{v:.3});if(s===7||s===9)add('snare',0,.13,0,{v:.6});if(n%2===0)add('hc',0,n%4?.24:.15,0,{v:.4});if(n%8===6)add('ho',0,.2,0,{v:.8});add('sh',0,[.07,.03,.1,.05][n%4],0,{v:.5});
   if(n%8===0)add('tamb',0,.12,0,{v:.8})},
  pad(c,add){add('reese',1,.55,c.r,{d:c.d,v:.5});c.v.forEach(m=>add('choir',2,.13,m-60,{d:c.d,v:.2}))}}
};
const unitFor=(q,bpm)=>[.5,1,2].reduce((a,b)=>Math.abs(Math.log(bpm/b/q))<Math.abs(Math.log(bpm/a/q))?b:a);

/* ===== трек = події, відсортовані за часом у долях ===== */
function compile(id,sty){
  const T=TUNES[id],S=STY[sty],u=unitFor(T.q,S.bpm),ev=[],chords=[],secs=[];let b=0;
  const put=(t,s,l,g,n,x)=>ev.push({b:t,s,l,g,n,d:x&&x.d||4,v:x&&x.v||0,k:x&&x.k||0,x:x&&x.x||0});
  const line=(k,sec,di,li)=>{const l=T.ln[k];if(di>=0)ev.push({b,ui:1,st:di,ln:li,len:0});let t=b;
    for(const h of l.h){chords.push({b:t,d:h.d*u,r:h.r,v:h.v});t+=h.d*u}
    const hi=sec.e==='brk'?['sop']:sec.e>.8?S.top:S.lead;
    for(const[arr,g0]of[[l.n,1],[l.b||[],.62]]){let p=b;for(const n of arr){if(n.m!=null){hi.forEach((s,j)=>put(p,s,3,(j?.24:.5)*g0*(s==='ssaw'?.72:s==='sop'?1.05:1)*(sec.in?.7:1),n.m-60,{d:Math.max(.2,n.d*u*.94)}));if(g0===1)ev.push({b:p,nt:n.m,d:n.d*u})}p+=n.d*u}}
    b=t};
  const sec=(e,x)=>{const s={b,e,...x};secs.push(s);return s};
  /* вступ: перші два рядки без слів, з наростанням */
  {const s=sec(.4,{in:1});for(const k of T.s[0].l.slice(0,2))line(k,s,-1);s.len=b-s.b;put(b-8<s.b?s.b:b-8,'rise',0,.3,0,{d:Math.min(8,s.len)});}
  T.s.forEach((q,i)=>{const di=T.dom?T.dom[i]:i;for(let r=0;r<q.rep;r++){const s=sec(q.e);[...q.l].forEach((k,j)=>line(k,s,di,j));s.len=b-s.b;
    if(q.e===1&&r===0){put(s.b,'crash',0,.4,0);}
    if(q.e==='brk'){const h=s.b+s.len-8;put(h,'rise',0,.42,0,{d:8});for(let k=0;k<8;k+=k<4?1:k<6?.5:.25)put(h+k,'snare',0,.12+.045*k,Math.round(k),{});put(s.b+s.len,'boom',0,.7,0);}}});
  const total=b;
  /* ритм-секція на сітці 1/16 */
  let ci=0;const at=t=>secs.findLast(s=>s.b<=t+1e-6);
  for(let n=0;n<total*4;n++){const t=n/4;while(ci<chords.length-1&&chords[ci+1].b<=t+1e-6)ci++;const s=at(t);if(s.e==='brk')continue;if(s.in&&t-s.b<s.len/2)continue;
    S.f(n,chords[ci],(a,l,g,m,x)=>put(t,a,l,g,m,{...x,d:(x&&x.d||3)/4}))}
  for(const c of chords){const s=at(c.b);if(S.pad)S.pad(c,(a,l,g,m,x)=>put(c.b,a,l,g,m,x));if(s.e==='brk'||s.in)c.v.forEach(m=>put(c.b,'choir',2,s.in?.1:.2,m-60,{d:c.d}))}
  ev.sort((x,y)=>x.b-y.b);
  return{ev,secs,total,u,sty,id};
}
if(typeof module!=='undefined')module.exports={bank,compile,TUNES,STY};

/* ===== відтворення: працює і в живому, і в офлайн-контексті ===== */
function rig(cx,B){
  const out=cx.createGain(),sh=cx.createWaveShaper(),co=cx.createDynamicsCompressor(),v=cx.createConvolver(),vi=cx.createGain(),d=cx.createDelay(1.5),di=cx.createGain(),fb=cx.createGain(),dp=cx.createBiquadFilter();
  const cu=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;cu[i]=Math.tanh(x*1.25)/Math.tanh(1.25)*.96}sh.curve=cu;
  co.threshold.value=-9;co.ratio.value=4;co.attack.value=.004;co.release.value=.14;co.knee.value=6;
  out.gain.value=.4;out.connect(co).connect(sh).connect(cx.destination);
  /* частота відлуння мусить збігатися з частотою пристрою (телефони 48000), інакше браузер кидає помилку; без відлуння музика все одно грає */
  try{const n=Math.floor(B.irL.length*cx.sampleRate/44100),ir=cx.createBuffer(2,n,cx.sampleRate);[B.irL,B.irR].forEach((a,c)=>{const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=a[Math.min(a.length-1,i*44100/cx.sampleRate|0)]});v.buffer=ir}catch(e){console.warn('no reverb',e)}
  vi.connect(v);const vo=cx.createGain();vo.gain.value=.55;v.connect(vo).connect(out);
  dp.type='bandpass';dp.frequency.value=1700;dp.Q.value=.5;fb.gain.value=.36;di.connect(d);d.connect(dp).connect(fb).connect(d);const dg=cx.createGain();dg.gain.value=.8;dp.connect(dg).connect(out);
  const bf={};for(const k in B)if(k.slice(0,2)!=='ir'){const b=cx.createBuffer(1,B[k].length,44100);b.getChannelData(0).set(B[k]);bf[k]=b}
  return{cx,out,vi,di,d,bf};
}
function mkRun(g,sty,mute){
  const cx=g.cx,all=cx.createGain(),duck=cx.createGain(),bus=[0,1,2,3].map(i=>{const b=cx.createGain();b.gain.value=mute&&mute[i]?0:1;return b});
  all.connect(g.out);bus[0].connect(all);bus[3].connect(all);bus[1].connect(duck);bus[2].connect(duck);duck.connect(all);
  const send=(b,to,v)=>{const s=cx.createGain();s.gain.value=v;b.connect(s);s.connect(to);all.sends.push(s)};all.sends=[];
  send(bus[3],g.vi,.26);send(bus[3],g.di,.2);send(bus[2],g.vi,.3);send(bus[2],g.di,.14);send(bus[0],g.vi,.035);
  return{g,all,duck,bus,S:STY[sty]};
}
/* баланс: на динаміках телефона чути середину й верх, тож вони мають бути виразні */
const TRIM={kT:.6,kH:.85,kE:.78,kD:.85,clap:1.6,snare:1.25,ho:2.3,hc:2.4,sh:2.2,tamb:2,crash:1.5,bass:.78,reese:.6,donk:.78,dr1:1.5,dr2:1.5,sop:.62,tremb:.85,tsym:1.75,bell:1.6,ssaw:1.35,piano:1.5,pluck:1.5,choir:.9};
function fire(r,e,t,P){
  const cx=r.g.cx,s=cx.createBufferSource(),v=cx.createGain(),g=e.g*(TRIM[e.s]||1);s.buffer=r.g.bf[e.s];let n=e.n;if(e.l===1&&n>7&&n<12)n-=12;
  s.playbackRate.value=e.s==='rise'?4/(e.d*P):2**(n/12);
  v.gain.setValueAtTime(g,t);let end=t+s.buffer.duration/s.playbackRate.value;
  if(e.l){const off=t+e.d*P,rel=e.l===3?.09:.05;
    if(off+rel<end){v.gain.setValueAtTime(g,off);v.gain.linearRampToValueAtTime(0,off+rel);end=off+rel}}
  s.connect(v).connect(r.bus[e.l]);s.start(t);s.stop(end+.01);
  if(e.k){const p=r.duck.gain;p.setValueAtTime(r.S.duck,t);p.linearRampToValueAtTime(1,t+P*.72)}
}
