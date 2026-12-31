"""Render the desert of the title, live and last slides: dunes and a fort like Derawar, lit from many sun positions.

The scene is ray-marched in a small WebGL program (own code, no picture from the internet) and saved as
transparent WebP images in deck/src/land. deck/src/desert.js puts a moving sky behind them and blends them by hour.
python scripts/render_desert.py [--only dawn noon] [--quick]
"""
import argparse
import base64
import io
import math
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[1] / "deck" / "src" / "land"
W, H, TOP = 1920, 700, 380  # the image covers rows 380 to 1080 of the slide

SHADER = """#version 300 es
precision highp float; out vec4 col; uniform vec2 off; uniform float ss; uniform vec3 sd, sc, ka, kg;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return ns(p)*.55+ns(p*2.03+7.)*.28+ns(p*4.1+3.)*.17; }
/* one row of dunes: long wind side, short steep slip face, sharp crest that wanders */
float dune(vec2 p, float len, float seed, vec2 dir){ float w=ns(p/len*vec2(.42,.3)+seed)*1.7+ns(p/len*1.1+seed*3.)*.22, t=fract(dot(p,dir)/len+w), k=.70;
  float a=t<k?t/k:(1.-t)/(1.-k); a=a*a*(3.-2.*a)*.35+a*.65; return a*smoothstep(.1,.62,ns(p/len*vec2(.33,.5)+seed*7.)); }
const vec3 F=vec3(205.,0.,900.); const float FA=.46;
float land(vec2 p){
  float z=p.y, lane=smoothstep(8.,26.,abs(z-57.)), far=smoothstep(75.,170.,z), near=1.-smoothstep(28.,46.,z);
  float open_=smoothstep(-60.,70.,p.x-z*.02)*smoothstep(60.,130.,z)*(1.-smoothstep(1000.,1500.,z));
  float h=dune(p,15.,3.3,vec2(.80,.42))*1.35*near*smoothstep(4.,12.,z);
  h+=far*(dune(p,105.,1.7,vec2(.74,.5))*8.5*(1.-.86*open_)+dune(p,48.,5.1,vec2(.7,.6))*3.4*(1.-.75*open_));
  h+=smoothstep(900.,2200.,z)*(26.*ns(p/420.+3.)+22.*dune(p,330.,9.,vec2(.8,.5)));
  h+=lane*.22*fbm(p*.16)*(1.+far);
  return h; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
/* fort: square plan, ten round bastions a side, tapering, with battlements */
float fort(vec3 p){ p.y-=land(F.xz)-1.; p.xz=rot(FA)*(p.xz-F.xz); const float R=112.; const float S=R*2./9.;
  float bound=max(max(abs(p.x),abs(p.z))-R-14.,p.y-42.); if(bound>12.) return bound;
  vec2 q=abs(p.xz); if(q.y>q.x) { q=q.yx; p.xz=p.zx; }
  float wall=max(abs(q.x-R)-2.4,p.y-25.-1.6*step(.45,fract(p.z/3.1))); wall=max(wall,q.y-R);
  float u=clamp(floor((p.z+R)/S+.5),0.,9.)*S-R; vec2 c=vec2(q.x-R,p.z-u); float r=9.1-p.y*.062, l=length(c), an=atan(c.y,c.x);
  float ring=.35*smoothstep(.6,.0,abs(p.y-27.))+.25*smoothstep(.5,.0,abs(p.y-19.));
  float tw=max(l-r-ring,p.y-32.5-1.9*step(.42,fract(an/6.2832*13.)));
  return min(wall,tw)*.72; }
float map(vec3 p){ return min((p.y-land(p.xz))*.55,fort(p)); }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)); }
float shade(vec3 p,vec3 d){ float t=.05+p.z*.002, r=1.; for(int i=0;i<110;i++){ vec3 q=p+d*t; float h=map(q); if(h<.0004*p.z*.2) return 0.; r=min(r,26.*h/t); t+=clamp(h,.03+t*.012,22.); if(t>420.||q.y>60.) break; } return smoothstep(0.,1.,r); }
void main(){
  vec2 px=(gl_FragCoord.xy+off)/ss; float y=1080.-px.y; vec3 ro=vec3(0.,3.4+land(vec2(0.,1.))*0.,0.), rd=normalize(vec3(px.x-960.,540.-y,2060.));
  float t=2.; bool hit=false; for(int i=0;i<800;i++){ vec3 p=ro+rd*t; float h=map(p); if(h<.00035*t){ hit=true; break; } t+=max(h,.0016*t); if(t>5200.||p.y>140.) break; }
  if(!hit&&rd.y>=-.0006){ col=vec4(0); return; }
  vec3 p=ro+rd*t; bool isF=fort(p)<(p.y-land(p.xz))*.55; vec3 n=nrm(p,isF?.12:.0012*t+.01), alb; float ao;
  if(isF){ vec3 q=p; q.y-=land(F.xz)-1.; q.xz=rot(FA)*(q.xz-F.xz); vec2 a=abs(q.xz); if(a.y>a.x){ a=a.yx; q.xz=q.zx; } float S=224./9., u=clamp(floor((q.z+112.)/S+.5),0.,9.)*S-112.; vec2 c=vec2(a.x-112.,q.z-u); float an=atan(c.y,c.x)*9.;
    alb=vec3(.43,.21,.115)*(.72+.5*fbm(vec2(an*.6+u,q.y*.35)))*(1.-.10*step(.7,fract(q.y*1.1)));
    float b=q.y-23., dia=abs(fract(an/3.4)-.5)*3.4+abs(b)*.75; if(abs(b)<3.&&length(c)<10.5) alb*=mix(.62,1.12,step(1.25,dia));
    float b2=q.y-14.5, d2=abs(fract(an/2.4+.5)-.5)*2.4+abs(b2); if(abs(b2)<1.6&&length(c)<10.5) alb*=mix(.7,1.08,step(.9,d2));
    alb=mix(vec3(.44,.27,.155),alb,smoothstep(-1.,9.,q.y+3.*ns(vec2(an,u)))); ao=.45+.55*smoothstep(8.,15.,length(c)<11.?15.:length(c)); ao*=.65+.35*smoothstep(0.,8.,q.y);
  } else { float w=ns(p.xz*.55)*3.+ns(p.xz*.12)*6., fade=exp(-t/42.), ph=p.z*7.2+p.x*2.6+w; 
    float big=exp(-t/150.)*.10*cos(p.z*1.5+p.x*.5+w*.7); n=normalize(n+vec3(.36,0.,1.)*(cos(ph)*.26*fade+big));
    n=normalize(n+vec3(hash(floor(p.xz*60.))-.5,0.,hash(floor(p.zx*60.)+3.)-.5)*.10*exp(-t/16.));
    alb=vec3(.47,.295,.165)*(.86+.24*fbm(p.xz*.035)); alb*=1.-.10*fade*smoothstep(.2,-1.,cos(ph)); ao=.62+.38*smoothstep(-.5,2.5,(land(p.xz)-.5*(land(p.xz+vec2(9.,0.))+land(p.xz-vec2(9.,0.))))+1.);
    float df=fort(p); ao*=.55+.45*smoothstep(0.,14.,df); }
  float l=max(0.,dot(n,sd)); float s=l>0.?shade(p+n*(.02+t*.0012),sd):0.;
  vec3 c=alb*(sc*l*s+ka*(.55+.45*n.y)*ao+kg*alb*(.5-.5*n.y+.25)*ao);
  if(!isF) c+=alb*sc*s*pow(max(0.,dot(reflect(-sd,n),-rd)),7.)*.16;
  float a=exp(-max(0.,t-120.)/2100.); c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); col=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),a); }
"""

PAGE = """(src)=>{ const c=document.createElement('canvas'); c.width=1920; c.height=100; const g=c.getContext('webgl2',{premultipliedAlpha:false,preserveDrawingBuffer:true,alpha:true}); if(!g) throw 'no webgl2';
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw g.getShaderInfoLog(o);return o;}, p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,src));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);g.useProgram(p);
 window.tile=(ox,oy,w,h,ss,u)=>{c.width=w;c.height=h;g.viewport(0,0,w,h);const f=(n,v)=>g['uniform'+v.length+'fv'](g.getUniformLocation(p,n),v);f('off',[ox,oy]);f('ss',[ss]);for(const k in u)f(k,u[k]);g.drawArrays(g.TRIANGLES,0,3);const b=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s);}; }"""


def sun(f):
    """Light for the part f of the day (0 = sunrise, 1 = sunset); the sun stays a little behind the viewer."""
    a = math.pi * f
    d = np.array([-math.cos(a), max(.075, math.sin(a) * 1.0), -.42 - .25 * math.sin(a)])
    low = 1 - min(1, math.sin(a) * 1.55)
    warm = np.array([1.55, 1.40, 1.14]) * (1 - low) + np.array([3.0, 1.30, .50]) * low
    sky = np.array([.20, .25, .35]) * (1 - low) + np.array([.27, .27, .44]) * low
    return d / np.linalg.norm(d), warm, sky, np.array([.55, .40, .28]) * (1 - .5 * low)


LIGHTS = {f"d{i}": sun(f) for i, f in enumerate((.02, .09, .2, .36, .5, .64, .8, .91, .98))}
LIGHTS["twilight"] = (np.array([0, 1, 0.]), np.array([.05, .045, .07]), np.array([.17, .14, .24]), np.array([.05, .04, .05]))
m = np.array([.62, .55, -.42])
LIGHTS["night"] = (m / np.linalg.norm(m), np.array([.16, .23, .44]), np.array([.035, .05, .105]), np.array([.01, .01, .02]))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--only", nargs="+", default=list(LIGHTS))
    p.add_argument("--quick", action="store_true")
    a = p.parse_args()
    ss = 1 if a.quick else 2
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        g = b.new_page()
        g.evaluate(PAGE, SHADER)
        for name in a.only:
            d, sc, ka, kg = LIGHTS[name]
            u = {"sd": d.tolist(), "sc": sc.tolist(), "ka": ka.tolist(), "kg": kg.tolist()}
            img, tw, th = np.zeros((H * ss, W * ss, 4), np.uint8), 480, 100
            for y in range(0, H * ss, th):
                for x in range(0, W * ss, tw):
                    raw = base64.b64decode(g.evaluate("a=>tile(...a)", [x, y, tw, th, ss, u]))
                    img[y:y + th, x:x + tw] = np.frombuffer(raw, np.uint8).reshape(th, tw, 4)
            im = img[::-1].astype(np.float32)
            im[..., :3] *= im[..., 3:] / 255  # average with premultiplied alpha, so the skyline has no dark edge
            im = im.reshape(H, ss, W, ss, 4).mean((1, 3))
            im[..., :3] /= np.maximum(im[..., 3:], 1) / 255
            out = Image.fromarray(np.clip(im + .5, 0, 255).astype(np.uint8), "RGBA")
            buf = io.BytesIO()
            out.save(buf, "WEBP", quality=84, method=6)
            (OUT / f"{name}.webp").write_bytes(buf.getvalue())
            print(name, len(buf.getvalue()) // 1024, "KB")
        b.close()


if __name__ == "__main__":
    main()
