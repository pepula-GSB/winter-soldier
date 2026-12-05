import math
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
import sys
SRC=sys.argv[1] if len(sys.argv)>1 else '/home/claude/google/fonts/ofl/unifrakturcook/UnifrakturCook-Bold.ttf'
t=TTFont(SRC);G=t['glyf'];H=t['hmtx'];cm=t['cmap']
def b(n):
    g=G[n];g.recalcBounds(G);return g.xMin,g.yMin,g.xMax,g.yMax
def draw(pen,n,dx=0,dy=0,m=(1,0,0,1)):
    G[n].draw(TransformPen(pen,(m[0],m[1],m[2],m[3],dx,dy)),G)
def rect(pen,cx,cy,w,h,ang):
    c,s=math.cos(ang),math.sin(ang);pts=[(-w/2,-h/2),(-w/2,h/2),(w/2,h/2),(w/2,-h/2)]
    pen.moveTo((cx+pts[0][0]*c-pts[0][1]*s,cy+pts[0][0]*s+pts[0][1]*c))
    for x,y in pts[1:]:pen.lineTo((cx+x*c-y*s,cy+x*s+y*c))
    pen.closePath()
def add(name,uni,base,extra):
    pen=TTGlyphPen(None);extra(pen);draw(pen,base);g=pen.glyph();G[name]=g;H[name]=H[base]
    t.setGlyphOrder(t.getGlyphOrder()+[name]) if name not in t.getGlyphOrder() else None
    for st in cm.tables:
        if st.isUnicode():st.cmap[uni]=name
ax0,ay0,ax1,ay1=b('acute');ACC=(ax0+ax1)/2;ABOT=ay0
def acute(base,caps=False):
    x0,y0,x1,y1=b(base);cx=x0+(x1-x0)*(0.5 if caps else 0.52)
    dy=y1+(70 if caps else 60)-ABOT
    return lambda pen:draw(pen,'acute',cx-ACC,dy)
def dot(base,caps=False):
    x0,y0,x1,y1=b(base);cx=(x0+x1)/2
    return lambda pen:rect(pen,cx,y1+230,280,280,0.785)
def ogonek(base,caps=False):
    x0,y0,x1,y1=b(base)
    return lambda pen:draw(pen,'cedilla',x1-(560 if not caps else 600),0)
def stroke(base,caps=False):
    x0,y0,x1,y1=b(base)
    cx=(x0+x1)/2 if not caps else x0+(x1-x0)*0.3
    return lambda pen:rect(pen,cx,(y1)*0.52,(x1-x0)*(0.95 if not caps else .55),110,0.55)
spec=[('aogonek',0x105,'a',ogonek),('Aogonek',0x104,'A',lambda b_:ogonek(b_,True)),('cacute',0x107,'c',acute),('Cacute',0x106,'C',lambda b_:acute(b_,True)),
('eogonek',0x119,'e',ogonek),('Eogonek',0x118,'E',lambda b_:ogonek(b_,True)),('lslash',0x142,'l',stroke),('Lslash',0x141,'L',lambda b_:stroke(b_,True)),
('nacute',0x144,'n',acute),('Nacute',0x143,'N',lambda b_:acute(b_,True)),('sacute',0x15b,'s',acute),('Sacute',0x15a,'S',lambda b_:acute(b_,True)),
('zacute',0x17a,'z',acute),('Zacute',0x179,'Z',lambda b_:acute(b_,True)),('zdotaccent',0x17c,'z',dot),('Zdotaccent',0x17b,'Z',lambda b_:dot(b_,True))]
for name,u,base,f in spec:add(name,u,base,f(base))

# readable k: stem from 'l' plus a diagonal arm and leg
def mk_k():
    import math
    pen=TTGlyphPen(None)
    def bar(x1,y1,x2,y2,w):
        cx,cy=(x1+x2)/2,(y1+y2)/2;L=math.hypot(x2-x1,y2-y1);a=math.atan2(y2-y1,x2-x1);rect(pen,cx,cy,L,w,a)
    bar(410,560,870,1080,KW);bar(500,610,900,40,KW*1.15)
    draw(pen,'l',110,0)
    g=pen.glyph();G['k']=g;H['k']=(max(H['k'][0],935),H['l'][1]+110)
KW=150
mk_k()
for l in t['GSUB'].table.LookupList.Lookup:
    for st in l.SubTable:
        if hasattr(st,'ligatures'):
            for f in list(st.ligatures):
                st.ligatures[f]=[lg for lg in st.ligatures[f] if not lg.LigGlyph.endswith('_k') and lg.LigGlyph not in('c_k','uni338F')]
                if not st.ligatures[f]:del st.ligatures[f]
t['maxp'].numGlyphs=len(t.getGlyphOrder())
if 'post' in t and hasattr(t['post'],'extraNames'):pass
t['name'].setName('WSFraktur',1,3,1,0x409);t['name'].setName('WSFraktur',4,3,1,0x409)
for k in ['fpgm','prep','cvt ']:
    if k in t:del t[k]
for n in t.getGlyphOrder():
    g=G[n]
    if hasattr(g,'program'):
        from fontTools.ttLib.tables import ttProgram
        p=ttProgram.Program();p.fromBytecode(b'');g.program=p
t.save('WSFraktur.ttf');print('ok')
