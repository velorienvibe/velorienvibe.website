import os, ctypes as C, re, math, sys, time
import numpy as np
from pathlib import Path
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless'
os.environ['LP_NUM_THREADS']='8'
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2')
P=C.c_void_p;I=C.c_int;U=C.c_uint;F=C.c_float;S=C.c_char_p
def fn(lib,n,ret,*args):
 f=getattr(lib,n);f.restype=ret;f.argtypes=args;return f
def gl(n,ret,*args):return fn(G,'gl'+n,ret,*args)
# Paired edges and depth from the website model.
import json
SOURCE = Path(__file__).resolve().parent
PROJECT = SOURCE.parent
outline=np.array(json.loads((SOURCE/'ribbon-outline.json').read_text()),dtype=float)
A=outline[:,:3].copy();B=outline[:,3:].copy()
for a in [A,B]:a[:,0]=(a[:,0]-575)/300;a[:,1]=(410-a[:,1])/300
n=len(A)
def cm(a,t):
 f=t*n;i=np.floor(f).astype(int);u=(f-i)[:,None]
 p0,p1,p2,p3=[a[(i+k)%n] for k in [-1,0,1,2]]
 t1=(p2-p0)*.46;t2=(p3-p1)*.46
 return (2*u**3-3*u**2+1)*p1+(u**3-2*u**2+u)*t1+(-2*u**3+3*u**2)*p2+(u**3-u**2)*t2
def unit(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-8)
N=336;M=22
t=np.arange(N)/N;a=cm(A,t);b=cm(B,t);origin=(a+b)*.5;half=(b-a)*.5
tangent=unit(cm(A,t+.0001)-cm(A,t-.0001)+cm(B,t+.0001)-cm(B,t-.0001))
from scipy.ndimage import gaussian_filter1d
origin=gaussian_filter1d(origin,3.,axis=0,mode='wrap')
half=gaussian_filter1d(half,3.,axis=0,mode='wrap')
tangent=unit(np.roll(origin,-1,axis=0)-np.roll(origin,1,axis=0))
normal=unit(np.cross(tangent,half));v=np.linspace(-1,1,M+1);j=(v+1)/2
rows=[];indices=[]
# The material blend is painted smoothly over the deep rounded return.
lip=np.exp(-((t*n-20)/3.3)**2)
f=np.clip((j-.46)/.5,0,1);f=f*f*(3-2*f)
for side in [-1,1]:
 pos=origin[:,None,:]+half[:,None,:]*v[None,:,None]+normal[:,None,:]*(.045*(1-v*v)[None,:,None]+side*.011)
 d1=np.roll(pos,-1,axis=0)-np.roll(pos,1,axis=0)
 d2=np.gradient(pos,axis=1)
 normals=unit(np.cross(d1,d2))*side
 mix=np.ones((N,M+1)) if side<0 else lip[:,None]*f[None,:]
 uv=np.stack(np.meshgrid(j,t),axis=-1)
 row=np.concatenate([pos,normals,uv,mix[:,:,None]],axis=-1).reshape(-1,9)
 off=len(rows)*(N*(M+1))
 rows.append(row)
 for i in range(N):
  k=(i+1)%N
  for jj in range(M):
   x=off+i*(M+1)+jj;y=off+k*(M+1)+jj
   indices += [x,y,y+1,x,y+1,x+1]
# bevelled, narrow metallic rims
for jidx in [0,M]:
 p1=rows[0].reshape(N,M+1,9)[:,jidx,:3];p2=rows[1].reshape(N,M+1,9)[:,jidx,:3]
 pts=np.stack([p1,p2],axis=1)
 d1=np.roll(pts,-1,axis=0)-np.roll(pts,1,axis=0);d2=pts[:,1]-pts[:,0]
 normals=unit(np.cross(d1,d2[:,None,:]))
 off=sum(len(r) for r in rows)
 uv=np.stack(np.meshgrid([0.,1.],t),axis=-1)
 rows.append(np.concatenate([pts,normals,uv,np.ones((N,2,1))*.82],axis=-1).reshape(-1,9))
 for i in range(N):
  x=off+i*2;y=off+2*((i+1)%N);indices += [x,y,y+1,x,y+1,x+1]
data=np.ascontiguousarray(np.concatenate(rows),dtype=np.float32);ind=np.ascontiguousarray(indices,dtype=np.uint32)
# Center the sculpture on the art panel.
center=(data[:,:3].max(0)+data[:,:3].min(0))/2
data[:,:3]-=center
size=int(os.environ.get('VV_SIZE','720'));ss=int(os.environ.get('VV_SS','1'));W=size*ss
d=fn(E,'eglGetDisplay',P,P)(None);m=I();mi=I();assert fn(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))(d,C.byref(m),C.byref(mi))
fn(E,'eglBindAPI',U,U)(0x30A0)
attrs=(I*17)(0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,24,0x3033,1,0x3040,0x40,0x3038)
config=P();count=I();assert fn(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))(d,attrs,C.byref(config),1,C.byref(count))
surf=fn(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I))(d,config,(I*5)(0x3057,W,0x3056,W,0x3038))
ctx=fn(E,'eglCreateContext',P,P,P,P,C.POINTER(I))(d,config,None,(I*3)(0x3098,3,0x3038))
assert fn(E,'eglMakeCurrent',U,P,P,P,P)(d,surf,surf,ctx)
vertex='''#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 uv;
layout(location=3) in float gold;
uniform float angle;
out vec3 n;out vec3 p;out vec2 tex;out float metal;out vec3 original;
void main(){
float c=cos(angle),s=sin(angle);
mat3 rot=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
p=rot*pos;n=rot*norm;tex=uv;metal=gold;original=pos;
gl_Position=vec4(p.xy/2.325,-p.z/5.,1.);
}'''
fragment='''#version 300 es
precision highp float;
in vec3 n;in vec3 p;in vec2 tex;in float metal;in vec3 original;
uniform sampler2D photo;uniform sampler2D depthReference;uniform vec3 center;uniform float angle;uniform int depthPass;
out vec4 frag;
float h(float x){return fract(sin(x*91.713)*43758.5453);}
float boxLight(vec3 r,vec3 dir,float width,float height,float softness){
 vec3 axis=normalize(dir);vec3 x=normalize(cross(vec3(0.,1.,.001),axis));vec3 y=cross(axis,x);
 float f=dot(r,axis);
 if(f<=0.)return 0.;
 float u=abs(dot(r,x)/f),v=abs(dot(r,y)/f);
 return exp(-pow(u/(width+softness*.75),2.7)-pow(v/(height+softness*.75),2.7));
}
void main(){
 if(depthPass==1){frag=vec4((original.z+3.)/6.,0.,0.,1.);return;}
 vec3 normal=normalize(n);if(normal.z<0.)normal=-normal;
 vec3 V=vec3(0.,0.,1.);
 // Tight longitudinal grooves perturb the studio reflections.
 float freq=tex.x*80.;
 float alias=1.-smoothstep(.4,1.4,fwidth(freq));
 vec3 along=normalize(dFdx(p)*dFdy(tex.y)-dFdy(p)*dFdx(tex.y)+vec3(1e-5));
 float groove=sin(freq*6.2831)*.022+sin(freq*15.7079)*.008;
 normal=normalize(normal+along*groove*alias*mix(.10,1.,metal));
 vec3 r=reflect(-V,normal);
 // A photographic strip-light studio: tall warm key, thin cool rim,
 // broad top fill and rear panels. Reflection edges are soft but defined.
 vec3 env=vec3(.034,.037,.042);
 float rough=mix(.18,.17,metal);
 env+=vec3(3.8,3.05,2.25)*boxLight(r,vec3(-3.,3.,4.),.43,.69,rough);
 env+=vec3(3.2,3.35,3.55)*boxLight(r,vec3(4.,1.,3.),.14,.70,rough);
 env+=vec3(1.65,1.58,1.42)*boxLight(r,vec3(0.,5.,-1.),.85,.33,rough);
 env+=vec3(1.15,.72,.36)*boxLight(r,vec3(-4.,-1.,-3.),.32,.69,rough);
 env+=vec3(1.18,.94,.64)*boxLight(r,vec3(1.,-4.,2.),.65,.20,rough);
 env+=vec3(2.2,1.72,1.07)*boxLight(r,vec3(3.,1.,-5.),.25,.61,rough);
 env+=vec3(.09,.08,.065)*max(0.,dot(normal,normalize(vec3(-.2,.6,.7))));
 float f=pow(1.-max(0.,dot(normal,V)),4.);
 vec3 base=mix(vec3(.026,.029,.037),vec3(.79,.49,.245),metal);
 base=mix(base, vec3(.83,.68,.49),f*.27);
 // Subpixel brushing oriented along the ribbon's length. Fixed on the
 // surface and attenuated at distance to prevent shimmering.
 float stripe=tex.x*80.;
 float fine=sin(stripe*6.2831+sin(tex.y*35.)*.16);
 float grain=(h(floor(stripe)+.86)-.5)*.06;
 float aa=1.-smoothstep(.35,1.3,fwidth(stripe));
 float brush=(fine*.115+grain)*aa*mix(.22,1.,metal);
 vec3 color=env*base*(1.+brush);
 color=color/(vec3(.67)+color);
 color=pow(color,vec3(1./2.2));
 // The original V1.1 artwork is the front-view texture reference.
 vec3 ref=original+center;
 vec2 photoUV=vec2((ref.x*300.+575.)/1150.,(410.-ref.y*300.)/810.);
 vec4 px=texture(photo,clamp(photoUV,0.,1.));
 float facing=smoothstep(.88,.999,cos(angle));
 vec4 dep=texture(depthReference,original.xy/4.65+0.5);
 float visibility=dep.a*(1.-smoothstep(.027,.07,abs(dep.r*6.-3.-original.z)));
 color=mix(color,px.rgb,facing*px.a*visibility);
 frag=vec4(color,1.);
}'''
def shader(tp,src):
 sh=gl('CreateShader',U,U)(tp);ptr=S(src.encode())
 gl('ShaderSource',None,U,I,C.POINTER(S),P)(sh,1,C.byref(ptr),None);gl('CompileShader',None,U)(sh)
 status=I();gl('GetShaderiv',None,U,U,C.POINTER(I))(sh,0x8B81,C.byref(status))
 if not status.value:
  buf=C.create_string_buffer(4096);gl('GetShaderInfoLog',None,U,I,P,P)(sh,4096,None,buf);raise Exception(buf.value)
 return sh
pr=gl('CreateProgram',U)();gl('AttachShader',None,U,U)(pr,shader(0x8B31,vertex));gl('AttachShader',None,U,U)(pr,shader(0x8B30,fragment));gl('LinkProgram',None,U)(pr);gl('UseProgram',None,U)(pr)
# Project the exact original reference art onto the model at its front pose.
# The alpha is a silhouette matte, not a brightness blend of the dark metal.
from scipy.ndimage import binary_closing, binary_fill_holes, label, gaussian_filter
im=Image.open(PROJECT/'assets/images/hero.webp').convert('RGB').crop((150,90,1300,900))
rgb=np.array(im); bright=rgb.max(2)>16
closed=binary_closing(bright,iterations=4)
holes=binary_fill_holes(closed)&~closed
labels,num=label(holes)
for i in range(1,num+1):
 region=labels==i
 if region.sum()<17000:closed|=region
alpha=np.uint8(gaussian_filter(closed.astype(float),1.1)*255)
photo=np.ascontiguousarray(np.dstack([rgb,alpha]))
tid=U();gl('GenTextures',None,I,C.POINTER(U))(1,C.byref(tid));gl('BindTexture',None,U,U)(0x0DE1,tid)
gl('TexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,1150,810,0,0x1908,0x1401,photo.ctypes.data)
for param in [0x2801,0x2800]:gl('TexParameteri',None,U,U,I)(0x0DE1,param,0x2601)
gl('Uniform1i',None,I,I)(gl('GetUniformLocation',I,U,S)(pr,b'photo'),0)
gl('Uniform3f',None,I,F,F,F)(gl('GetUniformLocation',I,U,S)(pr,b'center'),*center)
vao=U();gl('GenVertexArrays',None,I,C.POINTER(U))(1,C.byref(vao));gl('BindVertexArray',None,U)(vao)
for target,arr in [(0x8892,data),(0x8893,ind)]:
 buf=U();gl('GenBuffers',None,I,C.POINTER(U))(1,C.byref(buf));gl('BindBuffer',None,U,U)(target,buf);gl('BufferData',None,U,C.c_ssize_t,P,U)(target,arr.nbytes,arr.ctypes.data,0x88E4)
for idx,cnt,off in [(0,3,0),(1,3,12),(2,2,24),(3,1,32)]:
 gl('EnableVertexAttribArray',None,U)(idx);gl('VertexAttribPointer',None,U,I,U,U,I,P)(idx,cnt,0x1406,0,36,P(off))
gl('Viewport',None,I,I,I,I)(0,0,W,W);gl('Enable',None,U)(0x0B71)
u=gl('GetUniformLocation',I,U,S)(pr,b'angle')
draw=gl('DrawElements',None,U,I,U,P);clear=gl('Clear',None,U);uniform=gl('Uniform1f',None,I,F);read=gl('ReadPixels',None,I,I,I,I,U,U,P)
gl('ClearColor',None,F,F,F,F)(0,0,0,0);pixels=np.empty((W,W,4),np.uint8)
# Bake front visibility to avoid projecting the photo onto hidden back surfaces.
dp=gl('GetUniformLocation',I,U,S)(pr,b'depthPass')
intuniform=gl('Uniform1i',None,I,I)
intuniform(dp,1);clear(0x4000|0x0100);uniform(u,0);draw(4,len(ind),0x1405,None);read(0,0,W,W,0x1908,0x1401,pixels.ctypes.data)
depth=np.ascontiguousarray(pixels.copy())
gl('ActiveTexture',None,U)(0x84C1)
tid2=U();gl('GenTextures',None,I,C.POINTER(U))(1,C.byref(tid2));gl('BindTexture',None,U,U)(0x0DE1,tid2)
gl('TexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x1908,W,W,0,0x1908,0x1401,depth.ctypes.data)
for param in [0x2801,0x2800]:gl('TexParameteri',None,U,U,I)(0x0DE1,param,0x2600)
intuniform(gl('GetUniformLocation',I,U,S)(pr,b'depthReference'),1);intuniform(dp,0)
def render(a):
 clear(0x4000|0x0100);uniform(u,a);draw(4,len(ind),0x1405,None);read(0,0,W,W,0x1908,0x1401,pixels.ctypes.data)
 im=Image.fromarray(np.flipud(pixels).copy(),'RGBA')
 if ss>1:im=im.resize((size,size),Image.Resampling.LANCZOS)
 return im
if len(sys.argv)<2:
 for i,a in enumerate([0,.5,1.25,2.3,3.14,4.7]):render(a).save('ribbon-preview-%d.png'%i)
else:
 count=int(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
 start=time.time()
 for i in range(count):
  im=render(i*2*math.pi/count);im.save(out/('%04d.png'%i),compress_level=1)
  if i%60==0:print(i,round(time.time()-start,1),flush=True)
