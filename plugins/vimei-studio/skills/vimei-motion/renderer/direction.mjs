// The agent supplies creative judgments. The renderer can only check the record's
// structure and timing, never whether a reference was actually viewed.
const text = value => typeof value === 'string' && !!value.trim();
const styles = new Set(['motion','bold','capsule','editorial']);
const requireField = (ok, message) => { if (!ok) throw Error(message); };

export function sceneStyle(plan, scene) {
  return scene?.style ?? plan.style ?? 'motion';
}

export function validateScene(p,s,i,end) {
  const style = sceneStyle(p,s);
  requireField(styles.has(style), 'Unknown style at scene '+i);
  if (s.zoom!==undefined) {
    requireField(Array.isArray(s.zoom) && s.zoom.length===2 &&
      s.zoom.every(z=>Number.isFinite(z) && z>=1 && z<=1.2), 'Set zoom to two scales between 1 and 1.2.');
  }
  if (s.layout==='clean') {
    requireField(!['title','accent','kicker','items','translation','accentAt','values','icons'].some(k=>k in s),
      'A clean scene has no graphics. Put any spoken words in captions.');
    return;
  }
  if (style!=='motion') requireField(['headline','quote'].includes(s.layout),
    'Use headline or quote for this style.');
  if (s.accentAt!==undefined) {
    requireField(style==='editorial' && text(s.accent) && Number.isFinite(s.accentAt) &&
      s.accentAt>=s.at && end-s.accentAt>=.35,
      'Place accentAt inside the editorial scene with room to read it.');
  }
  if (s.translation!==undefined) requireField(style==='editorial' && text(s.translation) &&
    s.translation.length<=64, 'Use a short editorial translation.');
  if (style==='editorial') {
    requireField(s.title?.length<=32 && (!s.accent || s.accent.length<=22) &&
      (!s.kicker || s.kicker.length<=28), 'Shorten editorial copy at scene '+i);
    requireField(!p.captions?.some?.(c=>c.from<end && c.to>s.at),
      'Editorial type already occupies the caption area. Use scene.translation or a clean scene.');
  }
}

export function validateDirection(p) {
  const d=p.direction;
  requireField(d && typeof d==='object' && !Array.isArray(d),'A storyboard needs a direction record.');
  const mode=d.mode??'creative';
  requireField(['creative','quick','director'].includes(mode),'Choose creative, quick or director.');
  for (const key of ['concept','reason','look','sound'])
    requireField(text(d[key]),'Describe direction.'+key);
  requireField(Array.isArray(d.moments) && d.moments.length>0 &&
    d.moments.every(m=>Number.isFinite(m?.at) && m.at>=0 &&
      m.at<(p.sourceDuration??p.duration) && text(m.note)),
    'Anchor the direction to observed moments in source seconds.');
  const refs=d.references??[];
  requireField(Array.isArray(refs) && refs.every(r=>text(r?.source) && text(r.lesson)),
    'Give each inspected reference a source and a concrete lesson.');
  requireField(mode==='quick' || refs.length>0 || text(d.researchNote),
    'List inspected references or explain why external research was unavailable.');
  requireField(p.scenes.every(s=>text(s.intent)),'Explain the purpose of each storyboard scene.');
}

// Source time belongs to the original file. Scene time belongs to the edit.
// List every intersecting interval, including cuts that reorder source ranges.
export function coverage(from,to,segments) {
  if (!segments) return [[from,to]];
  return segments.flatMap(({offset,start,length})=>{
    const left=Math.max(from,offset), right=Math.min(to,offset+length);
    return right<=left?[]:[[start+left-offset,start+right-offset]];
  });
}

export function storyboard(p,fps=30) {
  validateDirection(p);
  const d=p.direction;
  const round=t=>Math.round(t*fps);
  const at=f=>(f/fps).toFixed(2);
  const lines=[
    'Vimei Studio  /  '+(d.mode??'creative')+'  /  '+p.duration.toFixed(2)+'s',
    'Concept   '+d.concept,'Why       '+d.reason,
    'Look      '+d.look+'  ·  '+p.color+'  ·  '+p.pace,'Sound     '+d.sound,
    '', 'Source observations',
    ...d.moments.map(m=>'  '+m.at.toFixed(2)+'s  '+m.note),
    '', d.mode==='quick' && !d.references?.length ? 'Quick edit / no new sources' : 'Research',
    ...(d.references??[]).map(r=>'  '+r.source+'  →  '+r.lesson),
    ...(d.researchNote?['  '+d.researchNote]:[]),
    '', 'Edit time  /  source time  /  treatment'
  ];
  p.scenes.forEach((s,i)=>{
    const first=round(s.at), last=round(p.scenes[i+1]?.at??p.duration);
    const src=coverage(first,last,p.segments).map(([a,b])=>at(a)+'–'+at(b)).join(' + ');
    const type=s.layout==='clean'?'clean':sceneStyle(p,s)+' / '+s.layout;
    lines.push(at(first)+'–'+at(last)+'  /  '+src+'  /  '+type,'  '+s.intent);
    const copy=[s.kicker,s.title,s.accent,s.translation,...(Array.isArray(s.items)?s.items:[])].filter(Boolean);
    if (copy.length) lines.push('  '+copy.join(' · '));
    if (s.accentAt!==undefined) lines.push('  Accent @ '+at(round(s.accentAt))+'s');
    if (s.zoom) lines.push('  Zoom '+s.zoom.join(' → '));
    for (const c of p.captions) {
      if (round(c.from)<last && round(c.to)>first) lines.push('  CC '+at(round(c.from))+'–'+at(round(c.to))+' '+c.text);
    }
  });
  return lines.join('\n');
}
