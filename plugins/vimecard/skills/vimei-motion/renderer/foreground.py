"""Optional subject layer. Uses a separately supplied RVM MobileNetV3 ONNX model."""
import argparse
import json
from pathlib import Path
import subprocess

import cv2
import numpy as np
from onnxruntime import InferenceSession, SessionOptions

args = argparse.ArgumentParser()
args.add_argument('model',type=Path)
args.add_argument('--out',type=Path,default=Path('subject'))
opt=args.parse_args()
plan=json.loads(Path('motion.json').read_text(encoding='utf8'))
source=Path(plan['source'])
if source.is_absolute() or not source.resolve().is_relative_to(Path.cwd()):
    raise SystemExit('Use a project-local video.')
settings=SessionOptions()
settings.intra_op_num_threads=3
session=InferenceSession(str(opt.model),settings,providers=['CPUExecutionProvider'])
shape=(1280,720,3)
limit=round(30*plan.get('sourceDuration',plan['duration']))
if not 1<=limit<=18000:
    raise SystemExit('Source duration must be at most 600s.')
opt.out.mkdir()
state={f'r{k}i':np.zeros((1,1,1,1),np.float32) for k in range(1,5)}
cmd=['ffmpeg','-nostdin','-v','error','-i',str(source),'-vf','fps=30,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280',
     '-frames:v',str(limit),'-pix_fmt','rgb24','-f','rawvideo','-']
with subprocess.Popen(cmd,stdout=subprocess.PIPE) as stream:
    for i in range(limit):
        buf=stream.stdout.read(int(np.prod(shape)))
        if len(buf)!=int(np.prod(shape)):
            raise SystemExit('Video ended early. Check source duration.')
        rgb=np.frombuffer(buf,dtype=np.uint8).reshape(shape)
        tensor=np.moveaxis(rgb.astype(np.float32)/255,-1,0)[None]
        color,opacity,*next_state=session.run(None,dict(state,src=tensor,downsample_ratio=np.array([.375],dtype=np.float32)))
        state=dict(zip(state,next_state))
        # Preserve original detail inside the silhouette and the model's edge colors.
        alpha=opacity[0,0]
        pixels=np.where((alpha>.985)[...,None],rgb,np.moveaxis(color[0],0,-1)*255)
        pixels[alpha<.01]=0
        bgra=np.clip(np.dstack([pixels[:,:,::-1],alpha*255]),0,255).astype('uint8')
        if not cv2.imwrite(str(opt.out/f'{i:05}.png'),bgra,[cv2.IMWRITE_PNG_COMPRESSION,2]):
            raise SystemExit('Could not save subject layer.')
    if stream.wait()!=0:
        raise SystemExit('Frame decode failed.')
st=source.stat()
(opt.out/'frames.json').write_text(json.dumps(dict(source=plan['source'],size=st.st_size,
    mtime=st.st_mtime_ns//1_000_000,frames=limit)),encoding='utf8')
print('Subject frames',limit)
