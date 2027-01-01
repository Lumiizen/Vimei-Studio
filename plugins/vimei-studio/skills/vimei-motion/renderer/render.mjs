import {bundle} from '@remotion/bundler';
import {renderMedia,selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export async function produce({rt,p,media,frames,start,out}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'vimei-'));
  const result = path.join(dir,'result.mp4');
  try {
    const serveUrl = await bundle({entryPoint:path.join(rt,'entry.jsx'),rootDir:rt,
      outDir:path.join(dir,'bundle'), publicDir:null,enableCaching:false});
    for (const {src,id} of media) {
      const file = path.join(serveUrl,'public',id);
      fs.mkdirSync(path.dirname(file),{recursive:true});
      try { fs.linkSync(src,file); } catch { fs.copyFileSync(src,file); }
    }
    // Keep notes and research references out of render-page input.
    const {direction, ...visual} = p;
    visual.scenes=p.scenes.map(({intent,...scene})=>scene);
    const params = {serveUrl,inputProps:{plan:visual},browserExecutable:process.env.VIMEI_CHROME || null};
    const composition = await selectComposition({...params,id:'VimeiMotion'});
    await renderMedia({...params,composition,codec:'h264',outputLocation:result,
      frameRange:[start,start+frames-1],concurrency:Math.min(3,os.availableParallelism()),crf:17,
      pixelFormat:'yuv420p',overwrite:false,licenseKey:process.env.REMOTION_LICENSE_KEY||null});
    fs.copyFileSync(result,out,fs.constants.COPYFILE_EXCL);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
}
