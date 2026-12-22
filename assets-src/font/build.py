import math,re,sys
import pathops
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.agl import UV2AGL
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import glyphs as G
ANG={'roman':0,'italic':5}
WIDE=1.07
PENS={None:(33,18),'thin':(27,17),'fine':(21,17.5),'ring':(18.5,15.5),'back':(33,18),'leg':(25,18),'leg2':(30,18)}
K=.57
def nib(style,p):
    a,b=PENS[p]; d=ANG[style]
    if p=='back': d=0
    if p in('thin',): d=d*.8
    if style=='italic': a*=.95
    t=math.radians(d);c,s=math.cos(t),math.sin(t)
    # R * diag(a,b)
    return (a*c,a*s,-b*s,b*c)
def inv(m):
    a,b,c,d=m;D=a*d-b*c;return(d/D,-b/D,-c/D,a/D)
def ap(m,p): return(m[0]*p[0]+m[2]*p[1],m[1]*p[0]+m[3]*p[1])
def segs(s):
    t=s.split();i=0;cur=None;out=[]
    while i<len(t):
        c=t[i];i+=1
        if c=='Z': out.append(('Z',));continue
        n={'M':2,'L':2,'V':2,'H':2,'C':6}[c];v=list(map(float,t[i:i+n]));i+=n
        if c in'ML': out.append((c,(v[0],v[1])))
        elif c=='C': out.append(('C',(v[0],v[1]),(v[2],v[3]),(v[4],v[5])))
        else:
            x0,y0=cur;x,y=v
            if c=='V': out.append(('C',(x0,y0+K*(y-y0)),(x-K*(x-x0),y),(x,y)))
            else: out.append(('C',(x0+K*(x-x0),y0),(x,y-K*(y-y0)),(x,y)))
        cur=(v[-2],v[-1])
    return out
def inside(p,m):
    L=edges(p,m[1]);return any(a<=m[0]<=b for a,b in zip(L[::2],L[1::2]))
def edges(p,y):
    return sorted(scan(p,[y],all=True))
def split(strokes):
    for s in strokes:
        pre=''
        if s[0]=='@': pre,s=s.split(' ',1);pre+=' '
        if s.startswith('DOT'): yield s;continue
        for q in s.split('M ')[1:]: yield pre+'M '+q.strip()
MISS=[]
def mkpath(gs,m):
    im=inv(m);S=100.;p=pathops.Path();pen=p.getPen();op=False
    q=lambda pt:tuple(S*v for v in ap(im,pt))
    for g in gs:
        if g[0]=='M': pen.moveTo(q(g[1]));op=True
        elif g[0]=='L': pen.lineTo(q(g[1]))
        elif g[0]=='C': pen.curveTo(*map(q,g[1:]))
        else: pen.closePath();op=False
    if op: pen.endPath()
    p.stroke(2*S,pathops.LineCap.BUTT_CAP,pathops.LineJoin.MITER_JOIN,14)
    p.convertConicsToQuads(.1)
    p=p.transform(m[0]/S,m[1]/S,m[2]/S,m[3]/S,0,0)
    p.simplify(fix_winding=True,keep_starting_points=False)
    return p
def box(lo,hi):
    p=pathops.Path();n=p.getPen();n.moveTo((-3000,lo));n.lineTo((3000,lo));n.lineTo((3000,hi));n.lineTo((-3000,hi));n.closePath();return p
def finish(gs,m,ends):
    """square, level ends: free ends are lengthened and then cut flat at the line they stand on"""
    if gs[-1][0]=='Z': return mkpath(gs,m)
    pts=[p for g in gs for p in g[1:]];ys=[p[1] for p in pts];V=math.hypot(m[1],m[3])
    lo,hi=-9e3,9e3;gs=list(gs);im=inv(m)
    if all(g[0] in 'ML' for g in gs): lo,hi=min(ys)-V,max(ys)+V
    for which in (1,0):
        if not ends[which]: continue
        g=gs[-1] if which else gs[1]
        e=gs[-1][-1] if which else gs[0][1]
        o=(g[-2] if g[0]=='C' else gs[-2][-1]) if which else g[1]
        d=(e[0]-o[0],e[1]-o[1]);u=ap(im,d);L=math.hypot(*u) or 1
        steep=g[0]=='L' and abs(d[1])>.45*abs(d[0])
        k=(3.2 if steep and (e[1]<=min(ys)+1 or e[1]>=max(ys)-1) else 1)/L
        if k*L>1:
            if e[1]<=min(ys)+1: lo=max(lo,e[1]-V)
            else: hi=min(hi,e[1]+V)
        n=(e[0]+d[0]*k,e[1]+d[1]*k)
        if which: gs.append(('L',n))
        else: gs=[('M',n),('L',e)]+gs[1:]
    p=mkpath(gs,m)
    if lo>-9e3 or hi<9e3: p=pathops.op(p,box(max(lo,-2900),min(hi,2900)),pathops.PathOp.INTERSECTION,fix_winding=True)
    return p
def draw(strokes,style,f0=lambda p:p):
    clip=[s for s in strokes if s.startswith('CLIP')];strokes=[s for s in strokes if not s.startswith('CLIP')]
    out=pathops.Path();mids=[];items=[]
    for i,s in enumerate(split(strokes)):
        # a hair of offset per stroke: the boolean engine drops shapes whose ends coincide exactly
        f=lambda p,i=i:(lambda q:(q[0]+.137*i,q[1]+.093*i))(f0(p))
        if s.startswith('DOT'):
            x,y,r=map(float,s.split()[1:]);x,y=f((x,y));p=pathops.Path();pen=p.getPen();k=r*.5523
            pen.moveTo((x+r,y));pen.curveTo((x+r,y+k),(x+k,y+r),(x,y+r));pen.curveTo((x-k,y+r),(x-r,y+k),(x-r,y));pen.curveTo((x-r,y-k),(x-k,y-r),(x,y-r));pen.curveTo((x+k,y-r),(x+r,y-k),(x+r,y));pen.closePath()
            items.append((None,p));continue
        pn=None
        if s[0]=='@': pn,s=s[1:].split(' ',1)
        gs=[(g[0],)+tuple(map(f,g[1:])) for g in segs(s)];m=nib(style,pn);c=None
        for g in gs:
            if g[0]=='L': mids.append(((c[0]+g[1][0])/2,(c[1]+g[1][1])/2))
            if g[0]=='C': mids.append(tuple((c[k]+3*g[1][k]+3*g[2][k]+g[3][k])/8 for k in(0,1)))
            if g[0]!='Z': c=g[-1]
        items.append((gs,m))
    full=[p if gs is None else finish(gs,p,(1,1)) for gs,p in items]
    EN=lambda gs:(gs[0][1],gs[-1][-1])
    for i,(gs,m) in enumerate(items):
        if gs is None: p=m
        elif gs[-1][0]=='Z': p=full[i]
        else:
            free=[]
            for w,e in enumerate(EN(gs)):
                hid=False;g=gs[-1] if w else gs[1];o=gs[-2][-1] if w else g[1]
                if clip and i<2 and all(x[0] in 'ML' for x in gs): free.append(True);continue
                if g[0]=='L' and abs(e[0]-o[0])<.2*abs(e[1]-o[1]): free.append(True);continue   # stems always run full height
                for j,(g2,_) in enumerate(items):
                    if j==i or g2 is None: continue
                    if g2[-1][0]!='Z' and j>i and any(math.dist(e,x)<14 for x in EN(g2)): continue
                    if all(inside(full[j],(e[0]+a,e[1]+b)) for a,b in((8,.01),(-8,.01),(.01,8),(.01,-8))): hid=True
                free.append(not hid)
            p=finish(gs,m,free)
        out=pathops.op(out,p,pathops.PathOp.UNION,fix_winding=True)
    if clip: out=pathops.op(out,box(*map(float,clip[0].split()[1:])),pathops.PathOp.INTERSECTION,fix_winding=True)
    out.simplify(fix_winding=True)
    MISS.extend((strokes[0][:40],m) for m in mids if not inside(out,m))
    return out
def scan(p,ys,all=False):
    """left/right ink edge per y, by flattening"""
    pts=[]
    from fontTools.pens.basePen import BasePen
    class F(BasePen):
        def _moveTo(s,p): s.a=s.c=p
        def _lineTo(s,p): pts.append((s.c,p));s.c=p
        def _qCurveToOne(s,b,d):
            a=s.c
            for i in range(1,9):
                t=i/8;s._lineTo(((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*d[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*d[1]))
        def _curveToOne(s,b,c,d):
            a=s.c
            for i in range(1,9):
                t=i/8;s._lineTo(tuple((1-t)**3*a[k]+3*t*(1-t)**2*b[k]+3*t*t*(1-t)*c[k]+t**3*d[k] for k in(0,1)))
        def _closePath(s): s._lineTo(s.a)
    p.draw(F(None));L={};R={}
    for y in ys:
        xs=[a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]) for a,b in pts if (a[1]<=y)!=(b[1]<=y)]
        if all: return xs
        if xs: L[y]=min(xs);R[y]=max(xs)
    return L,R
def build(style,family='Svendsans'):
    it=style=='italic';T=G.I if it else G.R;CX=G.ICX if it else G.CX
    sk=math.tan(math.radians(10)) if it else 0
    src={}
    for ch,(w,ss) in T.items(): src[ch]=(w,[(ss,0,0)])
    for ch,(b,m) in G.COMP.items():
        base='ı' if b=='i' else b;w,ss=T[base];dy=195 if b.isupper() and m!='cedil' else 0
        src[ch]=(w,[(ss,0,0),(G.ACC[m],CX[b],dy)])
    src['¨']=(300,[(G.ACC['uml'],150,0)]);src['˚']=(260,[(G.ACC['ring'],130,0)]);src['´']=(240,[(G.ACC['acute'],110,0)]);src['`']=(240,[(G.ACC['grave'],130,0)]);src['˜']=(300,[(G.ACC['tilde'],150,0)]);src['ˆ']=(280,[(G.ACC['circ'],140,0)]);src['¯']=(300,[(["@thin M 60 640 L 240 640"],0,0)]);src['¸']=(240,[(G.ACC['cedil'],130,0)])
    for a,b in (('“','‘'),('”','’'),('„','‚')): src[a]=(268,[(T[b][1],0,0),(T[b][1],122,0)])
    src['\u00a0']=src[' ']
    sup=lambda c,x,y,k=.56:(T[c][1],x,y,k)
    src['⅓']=(620,[sup('1',10,300),(["@fine M 440 691 L 150 19"],0,0),sup('3',350,0)])
    src['½']=(620,[sup('1',10,300),(["@fine M 440 691 L 150 19"],0,0),sup('2',350,0)])
    src['ª']=(260,[sup('a',10,330)]);src['º']=(260,[sup('o',10,330)])
    src['©']=(720,[(["@fine M 40 355 V 360 691 H 680 355 V 360 19 H 40 355 Z"],0,0),sup('C',220,155)]);src['®']=(720,[(["@fine M 40 355 V 360 691 H 680 355 V 360 19 H 40 355 Z"],0,0),sup('R',225,155)]);src['™']=(640,[sup('T',10,330,.5),sup('M',260,330,.5)])
    for ch,(w,parts) in list(src.items()):
        t=0 if ch in ' \u00a0' else 24 if ch.isupper() or ch.isdigit() else 17
        src[ch]=(round(w*WIDE)+t,[(q[0],q[1]+t/2)+tuple(q[2:]) for q in parts])
    area={};order=['.notdef'];cmap={};glyf={};adv={'.notdef':400};paths={}
    pen=TTGlyphPen(None);nd=draw(["@fine M 60 20 L 340 20 L 340 690 L 60 690 Z"],style);nd.draw(__import__('fontTools.pens.cu2quPen',fromlist=['x']).Cu2QuPen(pen,.5));glyf['.notdef']=pen.glyph()
    for ch,(w,parts) in src.items():
        alt=ch[1:];uc=ord(ch[0]);n=UV2AGL.get(uc,'uni%04X'%uc)+alt
        if n in glyf:n='uni%04X'%uc
        out=pathops.Path()
        for part in parts:
            ss,dx,dy=part[:3];k=part[3] if len(part)>3 else 1
            f=lambda p:((p[0]*k+dx)*WIDE+sk*(p[1]*k+dy-(240)),p[1]*k+dy)
            out=pathops.op(out,draw(ss,style,f),pathops.PathOp.UNION,fix_winding=True)
        out.simplify(fix_winding=True,clockwise=True)
        for part in parts:   # the finished glyph must still hold every stroke
            pass
        area[ch]=(abs(out.area),n)
        pen=TTGlyphPen(None);from fontTools.pens.cu2quPen import Cu2QuPen
        out.draw(Cu2QuPen(pen,.4));glyf[n]=pen.glyph();adv[n]=w;order.append(n);
        if not alt: cmap[uc]=n
        paths[ch]=(out,w,n)
    # optical kerning: even out the white between letters, slant removed
    ys=list(range(-180,740,20));prof={}
    for ch,(p,w,n) in paths.items():
        L,R=scan(p,ys);prof[ch]=({y:x-sk*(y-240) for y,x in L.items()},{y:w-(x-sk*(y-240)) for y,x in R.items()})
    def gap(a,b):
        ra=prof[a][1];lb=prof[b][0];zone=[y for y in ys if -20<=y<=(700 if a.isupper() and b.isupper() else 500)]
        v=[min(ra.get(y,150),150)+min(lb.get(y,150),150) for y in zone];v=[min(x,190) for x in v]
        hard=min([ra[y]+lb[y2] for y in ra for y2 in (y-20,y,y+20) if y2 in lb] or [200])
        return sum(v)/len(v),hard
    low=list('abcdefghijklmnopqrstuvwxyzæøåéöäü')+['a.ss01','å.ss01'];up=list('ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ');pu=list('.,-’')
    tl=gap('n','n')[0];tu=gap('H','H')[0];tm=gap('H','n')[0];k=[]
    for a in low+up+pu:
        for b in low+up+pu:
            if a in pu and b in pu or (a in low and b in up): continue
            g,h=gap(a,b);t=tu if a in up and b in up else tm if a in up else tl
            if b in pu or a in pu: t=tl+18
            v=(t-g)*.62
            if h+v<26: v=26-h if h<26 or v<0 else v
            v=max(-105,min(70,v))
            if abs(v)>=9: k.append(f"pos {paths[a][2]} {paths[b][2]} {round(v)};")
    fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyf)
    fb.setupHorizontalMetrics({n:(adv[n],fb.font['glyf'][n].xMin if hasattr(fb.font['glyf'][n],'xMin') else 0) for n in order})
    fb.setupHorizontalHeader(ascent=990,descent=-310)
    sn='Italic' if it else 'Regular'
    fb.setupNameTable(dict(familyName=family,styleName=sn,uniqueFontIdentifier=f'1.0;{family} {sn}',fullName=f'{family} {sn}',psName=family.replace(' ','')+'-'+sn,version='Version 3.000',copyright='Copyright 2026 Glenn Svendsen',licenseDescription='This Font Software is licensed under the SIL Open Font License, Version 1.1.',licenseInfoURL='https://openfontlicense.org',vendorURL='https://www.glennsvendsen.com'))
    fb.setupOS2(version=4,sTypoAscender=990,sTypoDescender=-310,sTypoLineGap=0,usWinAscent=1000,usWinDescent=310,sxHeight=500,sCapHeight=710,usWeightClass=400,fsSelection=(1 if it else 64)|128,achVendID='GLSV')
    fb.setupPost(italicAngle=-10 if it else 0);fb.font['head'].macStyle=2 if it else 0
    addOpenTypeFeaturesFromString(fb.font,'languagesystem DFLT dflt; languagesystem latn dflt; feature kern {\n'+'\n'.join(k)+'\n} kern; feature ss01 { sub a by a.ss01; sub aring by aring.ss01; sub aacute by aacute.ss01; sub adieresis by adieresis.ss01; } ss01;')
    base='svendsans'+('-italic' if it else '')
    fb.save(base+'.ttf');fb.font.flavor='woff2';fb.save('../../fonts/'+base+'.woff2')
    print('lost strokes:',MISS[:8],len(MISS));print(base,len(cmap),'chars',len(k),'kerns')
for s in sys.argv[1:] or ('roman','italic'): build(s)
