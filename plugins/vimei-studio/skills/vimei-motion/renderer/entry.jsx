import React from 'react';
import {sceneStyle} from './direction.mjs';
import {AbsoluteFill,Audio,Composition,Img,OffthreadVideo,Sequence,registerRoot,staticFile,useCurrentFrame} from 'remotion';
import {useGsapTimeline} from '@remotion/gsap';

const font = '"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif';
const serif = '"Songti SC","Noto Serif CJK SC","SimSun",Georgia,serif';
const ink='#101c1c', white='#fffaf0';
const tint=(c,t)=>'#'+c.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*(1-t)+255*t).toString(16).padStart(2,'0')).join('');
const size=(s,width,max,lines=1)=>Math.min(max,Math.floor(width*lines/[...s].reduce((n,k)=>n+(/[\x00-\x7F]/.test(k)?.61:1.05),0)));
const cover={height:'100%',width:'100%',objectFit:'cover'};
const tag=f=>String(f).padStart(5,'0');
function Art({icon,color,index}) {
  return <svg width="144" height="144" viewBox="-80 -80 160 160" fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round">
    {icon==='flower'?<>{Array.from({length:8},(_,i)=><ellipse key={i} cy="-35" rx="15" ry="29" transform={'rotate('+i*45+')'}/>)}<circle r="13" fill={color}/></>:
    icon==='citrus'?<><circle cy="8" r="53"/><circle cy="8" r="44"/>{Array.from({length:8},(_,i)=><path key={i} d="M0 4V-35" transform={'rotate('+i*45+' 0 8)'}/>)}<path d="M-6 -46Q27 -81 55 -60Q23 -37 -6 -46Z" fill={color}/></>:
    icon==='bean'?<g transform="rotate(35)"><ellipse rx="45" ry="65"/><path d="M0 -63C-40 -4 40 4 0 63M-18 -46Q-37 -25 -32 12"/></g>:
    <><circle r="60" opacity=".45"/><text y="22" textAnchor="middle" fontFamily="Georgia" fontSize="65" fill={color} stroke="none">{'0'+(index+1)}</text></>}
  </svg>;
}

function CoffeeStudy({t,color}) {
  const a=t/30;
  const light=tint(color,.72);
  return <svg viewBox="0 0 1080 1920" style={cover}>
    <defs>
      <radialGradient id="brew"><stop offset=".52" stopColor="#351f16"/><stop offset=".89" stopColor="#784429"/><stop offset="1" stopColor="#d5955d"/></radialGradient>
      <linearGradient id="china" x2="1" y2="1"><stop stopColor="#fffefa"/><stop offset="1" stopColor="#c3d8d6"/></linearGradient>
      <filter id="shadow" x="-80%" y="-80%" width="260%" height="260%"><feDropShadow dx="18" dy="32" stdDeviation="23" floodOpacity=".36"/></filter>
    </defs>
    <g transform={'translate(540 '+(963+Math.sin(a*2)*8)+')'}>
      {[0,1,2].map(i=><circle key={i} r={274+(a*40+i*50)%150} fill="none" stroke={light} strokeWidth="2" opacity={.42*(1-((a*40+i*50)%150)/150)}/>)}
      <g filter="url(#shadow)"><circle r="244" fill="url(#china)"/><circle r="226" stroke="#95aaa9" strokeWidth="2" fill="none"/></g>
      <g transform={'rotate('+(24+Math.sin(a*1.6)*6)+')'} filter="url(#shadow)">
        <rect x="92" y="-35" width="126" height="70" rx="29" fill="url(#china)"/>
        <circle r="175" fill="url(#china)"/><circle r="160" fill="url(#brew)" stroke="#fffdf1" strokeWidth="6"/>
      </g>
      <g transform={'scale('+(1+Math.sin(2.5*a)*.022)+')'} fill="#f8ddaf">
        {[0,1,2,3].map(i=><path key={i} transform={'translate(0 '+(56-i*37)+') scale('+(1-i*.155)+')'} d="M0 47 C-134 0 -104 -72 -53 -37 Q0 15 53 -37 C104 -72 134 0 0 47Z"/>)}
        <path d="M0 -96Q-100 -162 0 -68Q100 -162 0 -96 M-5 -96Q-8 -28 0 133Q8 42 5 -96Z"/>
      </g>
    </g>
  </svg>;
}
function Footage({p,front=false}) {
  const t=useCurrentFrame();
  if (front) {
    const part=p.segments?.find(v=>t>=v.offset && t<v.offset+v.length);
    const sourceTime=part?t-part.offset+part.start:t;
    return <Img style={cover} src={staticFile('matte/'+tag(sourceTime)+'.png')}/>;
  }
  if (p.segments) return p.segments.map(({start,length,offset},i)=>
    <Sequence key={i} from={offset} durationInFrames={length}>
      <OffthreadVideo src={staticFile(p.source)} muted={Boolean(p.audio)} trimBefore={start} style={cover}/>
    </Sequence>);
  if (p.source) return <OffthreadVideo src={staticFile(p.source)} muted={Boolean(p.audio)} style={cover}/>;
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 80% 15%,'+p.color+',transparent 78%),linear-gradient(130deg,#14221f,#101215)'}}>{p.art==='coffee'?<CoffeeStudy t={t} color={p.color}/>:null}</AbsoluteFill>;
}
function TypePanel({p,s}) {
  const bold=p.style==='bold', light=tint(p.color,.60);
  const scope=useGsapTimeline(({timeline,selector})=>{
    const beat={natural:1.16,balanced:1,fast:.8}[p.pace];
    if(bold) {
      timeline.fromTo(selector('.phrase'),{opacity:0,y:48},{opacity:1,y:0,duration:.33*beat,stagger:.135*beat,ease:'power3.out'},0);
    } else {
      timeline.fromTo(selector('.phrase'),{opacity:0,scale:.78,y:18},{opacity:1,scale:1,y:0,duration:.38*beat,ease:'back.out(1.7)',stagger:.13*beat},0);
    }
  });
  const words=[s.title,s.accent].filter(Boolean);
  const base=bold?{fontWeight:900,letterSpacing:'-.035em',lineHeight:1.07,WebkitTextStroke:'2px currentColor',
    textShadow:'0 6px 24px #010b0bc2',transform:'skew(-9deg)'}:
    {fontWeight:750,lineHeight:1.18,borderRadius:100,padding:'17px 51px 20px',boxShadow:'0 12px 29px #07161055'};
  return <AbsoluteFill ref={scope} style={{color:white,fontFamily:font}}>
    <AbsoluteFill style={{background:'linear-gradient(#07141172,transparent 41%,transparent 59%,#07141155)'}}/>
    <div style={{position:'absolute',left:68,right:68,top:(!p.source&&!p.art)?570:bold?282:215,
      display:'flex',alignItems:'center',flexDirection:'column'}}>
      {words.map((word,k)=>{
        const primary=k===words.length-1;
        const sz=size(word,bold?833:741,bold?(primary?156:107):(primary?106:74));
        const look=bold?{color:primary?light:white,fontSize:sz}:
          {background:primary?tint(p.color,.89):tint(p.color,.08),color:primary?ink:'#fff',fontSize:sz};
        return <div className="phrase" key={k} style={{marginTop:k?(bold?6:-4):0,marginLeft:primary?24:-38}}>
          <div style={{...base,...look,whiteSpace:'nowrap'}}>{word}</div>
        </div>;
      })}
    </div>
  </AbsoluteFill>;
}

function Panel({p,s,i}) {
  const scope=useGsapTimeline(({timeline,selector})=>{
    const beat={natural:1.16,balanced:1,fast:.8}[p.pace];
    const enter=(k,from,to,pos)=>{
      const els=selector(k);
      if (els.length) timeline.fromTo(els,from,{...to,duration:to.duration*beat,stagger:(to.stagger||0)*beat},pos*beat);
    };
    enter('.backdrop',{opacity:0},{opacity:1,duration:.22},0);
    enter('.label',{opacity:0,y:18},{opacity:1,y:0,duration:.28,ease:'power2.out'},0);
    enter('.title',{opacity:0,y:58,scale:.955},{opacity:1,y:0,scale:1,duration:.43,ease:'power3.out'},.04);
    enter('.word',{opacity:0,x:-32},{opacity:1,x:0,duration:.41,ease:'power3.out'},.17);
    enter('.token',{opacity:0,y:45,scale:.9},{opacity:1,y:0,scale:1,duration:.42,ease:'back.out(1.45)',stagger:.135},.19);
    enter('.fill',{scaleX:0},{scaleX:1,stagger:.1,duration:.65,ease:'expo.out'},.29);
    enter('.orbit',{rotation:-22},{rotation:38,duration:8,ease:'none'},0);
  },{dependencies:[i]});
  const light=tint(p.color,.62);
  const cards=['steps','compare'].includes(s.layout);
  const quote=s.layout==='quote';
  const top=(!p.source && !p.art)?540:cards?114:quote?173:185;
  const panelHeight=cards?530:quote?350:440;
  return <AbsoluteFill ref={scope} style={{fontFamily:font,color:white}}>
    <AbsoluteFill className="backdrop" style={{background:'linear-gradient(180deg,#071411ab 0%,#07141166 25%,transparent 47%,transparent 55%,#0509085c 83%)'}}/>
    <div style={{position:'absolute',top,left:60,width:960,height:panelHeight}}>
      {cards||quote?<AbsoluteFill className="backdrop" style={{borderRadius:46,overflow:'hidden',background:'linear-gradient(124deg,#0c1719f7,#132221f5 69%,'+p.color+'f5)',border:'2px solid #ffffff35',boxShadow:'0px 18px 42px #03090944'}}>
        <div className="orbit" style={{position:'absolute',right:-174,top:-292,width:600,height:600}}>
          {[0,1,2,3,4,5].map(k=><div key={k} style={{position:'absolute',inset:13*k,border:'1px solid '+light+'38',borderRadius:'50%'}}/>)}
        </div>
      </AbsoluteFill>:null}
      <div style={{position:'relative',textAlign:'center',padding:cards?28:quote?42:0}}>
        <div className="label" style={{fontWeight:650,fontSize:29,letterSpacing:4,color:light,marginBottom:15,textTransform:'uppercase',textShadow:'0 2px 8px #0006'}}>{s.kicker}</div>
        <div className="title" style={{fontWeight:700,textWrap:'balance',overflowWrap:'anywhere',fontFamily:cards?font:serif,lineHeight:1.19,fontSize:size(s.title,835,cards?83:quote?96:137),textShadow:'0px 5px 23px #0006'}}>{s.title}</div>
        {s.accent&&!cards?<div className="word" style={{fontSize:size(s.accent,850,quote?76:128),color:light,lineHeight:1.19,fontWeight:850,letterSpacing:1,textShadow:'0 4px 30px #0008'}}>{s.accent}</div>:null}
        {s.layout==='steps'?<div style={{display:'flex',justifyContent:'center',gap:16,marginTop:25}}>
          {s.items.map((label,j)=><div className="token" key={j} style={{width:275,height:248,borderRadius:27,paddingTop:12,background:'#0716158a',border:'2px solid '+light+'47'}}>
            <Art index={j} color={light} icon={s.icons?.[j]}/><div style={{fontWeight:650,marginTop:10,fontSize:size(label,236,55)}}>{label}</div></div>)}
        </div>:null}
        {s.layout==='compare'?<div style={{margin:'30px 18px 0'}}>{s.items.map((label,j)=><div className="token" key={j} style={{marginBottom:26}}>
          <div style={{display:'flex',justifyContent:'space-between',fontWeight:600,fontSize:size(label,622,51)}}><span>{label}</span><span style={{color:light}}>{s.values?.[j]}</span></div>
          <div style={{background:'#ffffff1a',marginTop:14,height:17,borderRadius:20,overflow:'hidden'}}><div className="fill" style={{height:'100%',background:j?light:'#f7edda',width:s.values?100*s.values[j]/Math.max(...s.values,0.00001)+'%':'100%',transformOrigin:'left'}}/></div>
        </div>)}</div>:null}
      </div>
    </div>
  </AbsoluteFill>;
}

function Caption({c,color,style}) {
  const ref=useGsapTimeline(({timeline,selector})=>{
    timeline.fromTo(selector('.line'),{opacity:0,y:18},{opacity:1,y:0,duration:.15,ease:'power2.out',stagger:.035});
  });
  const index=c.highlight?c.text.indexOf(c.highlight):-1;
  const pill={display:'inline-block',background:style==='bold'?'#03070668':'#081010df',textShadow:'0 2px 7px #0008',borderRadius:style==='capsule'?56:18,padding:'11px 29px',maxWidth:920,textWrap:'balance',overflowWrap:'anywhere'};
  return <div ref={ref} style={{position:'absolute',top:1320,width:'100%',textAlign:'center',color:'white',fontFamily:font,lineHeight:1.22}}>
    <div className="line"><span style={{...pill,fontWeight:730,fontSize:size(c.text,808,66,2)}}>{index<0?c.text:<>{c.text.slice(0,index)}<span style={{color:tint(color,.62)}}>{c.highlight}</span>{c.text.slice(index+c.highlight.length)}</>}</span></div>
    {c.translation?<div className="line" style={{marginTop:8}}><span style={{...pill,fontSize:size(c.translation,814,42,2),fontWeight:530,padding:'7px 24px'}}>{c.translation}</span></div>:null}
  </div>;
}
// Keep the face clear. A timed accent is part of the sentence, not a second subtitle.
function Editorial({p,s,i}) {
  const current=useCurrentFrame();
  const t=current/30;
  const length=Math.round(30*(p.scenes[i+1]?.at??p.duration))-Math.round(s.at*30);
  const fadeIn=p.scenes[i-1]?.layout==='clean'?Math.min(1,(current+1)/5):1;
  const fadeOut=p.scenes[i+1]?.layout==='clean'?Math.min(1,(length-current)/5):1;
  const speed={natural:1.12,balanced:1,fast:.82}[p.pace];
  const scope=useGsapTimeline(({timeline,selector})=>{
    timeline.fromTo(selector('.lead'),{opacity:0,y:16},{opacity:1,y:0,duration:.21*speed,ease:'power2.out'},0);
    if (s.translation) timeline.fromTo(selector('.subline'),{opacity:0,y:5},
      {opacity:1,y:0,duration:.18*speed,ease:'power2.out'},.05);
  },{dependencies:[s.title,s.translation,speed]});
  const cue=s.accentAt===undefined ? .16*speed:s.accentAt-s.at;
  const progress=Math.min(1,Math.max(0,(t-cue)/(.32*speed)));
  const stroke=Math.min(1,Math.max(0,(t-cue-.17*speed)/(.34*speed)));
  const centered=s.layout==='quote';
  const edge=tint(p.color,.60);
  const brush='"Xingkai SC","STXingkai","Kaiti SC","KaiTi",'+serif;
  const fontSize=(word,maxWidth,base)=>Math.min(base,size(word,maxWidth,base));
  return <AbsoluteFill ref={scope} style={{fontFamily:serif,opacity:fadeIn*fadeOut,color:'#fff9ea',textShadow:'0 4px 14px #271408b0'}}>
    <AbsoluteFill style={{background:'linear-gradient(to bottom,transparent 43%,rgba(26,14,6,.10) 50%,rgba(26,14,6,.64) 70%,rgba(26,14,6,.45) 100%)'}}/>
    <div style={{position:'absolute',left:104,width:828,bottom:416,textAlign:centered?'center':'left',whiteSpace:'nowrap'}}>
      <div className="lead">
        {s.kicker?<div style={{fontSize:fontSize(s.kicker,725,43),letterSpacing:3,marginBottom:14}}>{s.kicker}</div>:null}
        <div style={{fontSize:fontSize(s.title,790,s.accent?92:110),lineHeight:1.18,fontWeight:650,letterSpacing:1}}>{s.title}</div>
      </div>
      {s.accent?<div style={{position:'relative',display:'inline-block',margin:'6px 0 0 -4px',transform:'rotate(-2deg)'}}>
        <div style={{fontFamily:brush,fontSize:fontSize(s.accent,791,174),lineHeight:1.12,fontWeight:700,color:edge,
          padding:'0 14px 6px',clipPath:'inset(-12% '+(100-100*progress)+'% -12% 0)',opacity:Math.min(1,progress*5)}}>{s.accent}</div>
        <svg viewBox="0 0 330 32" preserveAspectRatio="none" style={{position:'absolute',bottom:-2,right:12,width:'54%',height:31}}>
          <path d="M3 24Q183 1 325 14" pathLength="1" fill="none" stroke={edge} strokeWidth="3.6"
            strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1-stroke}/>
        </svg>
      </div>:null}
      {s.translation?<div className="subline" style={{color:'#fff8e9',fontFamily:'Baskerville, Georgia, '+serif,
        fontSize:fontSize(s.translation,800,54),fontStyle:'italic',fontWeight:600,lineHeight:1.18,marginTop:26}}>{s.translation}</div>:null}
    </div>
  </AbsoluteFill>;
}

function Treatment({p,s,i}) {
  if (s.layout==='clean') return null;
  const style=sceneStyle(p,s);
  if (style==='editorial') return <Editorial s={s} p={p} i={i}/>;
  if (style==='motion') return <Panel s={s} p={p} i={i}/>;
  return <TypePanel s={s} p={{...p,style}}/>;
}

function Movie({plan:p}) {
  const t=useCurrentFrame();
  const f=x=>Math.round(30*x);
  const i=p.scenes.findLastIndex(s=>f(s.at)<=t);
  const scene=p.scenes[i], style=sceneStyle(p,scene);
  const behind=p.foreground && ['bold','motion'].includes(style) && scene.layout==='headline';
  const [start,end]=scene.zoom??[1,1];
  const u=(t-f(scene.at))/Math.max(1,f(p.scenes[i+1]?.at??p.duration)-f(scene.at)-1);
  const camera={transform:'scale('+(start+(end-start)*(.5-.5*Math.cos(Math.PI*u)))+')', transformOrigin:'50% 35%'};
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    <AbsoluteFill style={camera}><Footage p={p}/></AbsoluteFill>
    {p.scenes.map((s,i)=><Sequence key={i} from={f(s.at)} durationInFrames={f(p.scenes[i+1]?.at??p.duration)-f(s.at)}>
      <Treatment s={s} p={p} i={i}/>
    </Sequence>)}
    {behind?<AbsoluteFill style={camera}><Footage p={p} front/></AbsoluteFill>:null}
    {p.captions.map((c,i)=><Sequence key={i} from={f(c.from)} durationInFrames={f(c.to)-f(c.from)}>
      <Caption c={c} color={p.color} style={style}/>
    </Sequence>)}
    {p.audio?<Audio src={staticFile(p.audio)}/>:null}
  </AbsoluteFill>;
}
const Root=()=> <Composition id="VimeiMotion" component={Movie} width={1080} height={1920} fps={30} durationInFrames={180}
  calculateMetadata={({props})=>({durationInFrames:Math.round(props.plan.duration*30)})}/>;
registerRoot(Root);
