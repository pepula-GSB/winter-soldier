import sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
sys.path.insert(0,'.')
import build_soldier as b
combos=[('uni_mantel','hat_stahlhelm'),('uni_feldbluse','hat_feldmuetze'),('uni_winter','hat_pelz'),('uni_tropen','hat_m43'),('uni_feldbluse','hat_schirm')]
L=np.array([0.4,0.8,0.6]);L/=np.linalg.norm(L)
def draw(ax,groups,az,zl):
    polys=[];cols=[]
    for g in groups:
        for k,lst in b.tris[g].items():
            rgb=b.MATS[k][0]
            for t in lst:
                n=np.cross(t[1]-t[0],t[2]-t[0]);n/=np.linalg.norm(n)+1e-12
                sh=0.45+0.55*max(0,np.dot(n,L))
                polys.append(t[:,[0,2,1]]);cols.append(np.clip(np.array(rgb)/255*sh,0,1))
    ax.add_collection3d(Poly3DCollection(polys,facecolors=cols,edgecolors='none'))
    ax.set_xlim(-.4,.4);ax.set_ylim(-.4,.4);ax.set_zlim(*zl);ax.set_box_aspect((.8,.8,zl[1]-zl[0]))
    ax.view_init(8,az);ax.axis('off')
fig=plt.figure(figsize=(16,10),facecolor='#cfd6dc')
for i,(u,h) in enumerate(combos):
    ax=fig.add_subplot(2,5,i+1,projection='3d');draw(ax,['base',u,h],120,(0.2,1.9));ax.set_title(u+' + '+h,fontsize=8)
    ax=fig.add_subplot(2,5,i+6,projection='3d');draw(ax,['base',h],120,(1.45,1.85));ax.set_title(h,fontsize=8)
plt.tight_layout();plt.savefig('parts.png',dpi=85,facecolor=fig.get_facecolor())
