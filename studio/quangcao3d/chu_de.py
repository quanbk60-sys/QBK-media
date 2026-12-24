"""Chủ đề (nền, đèn, hạt bay, màu chữ). Thêm chủ đề mới: chép một mục trong CHU_DE rồi đổi số. Màu ánh sáng là tuyến tính, màu chữ là 0..255.
Đèn chính (keyCol, ambUp, ambDn) giữ gần trung tính để sản phẩm không bị ám màu (bài học 16/12/2026)."""
import numpy as np
B=lambda *r:np.array(r,float)
n_=lambda v:np.asarray(v,float)/np.linalg.norm(v)
base=dict(pool=0.,rough=1.,mound=0.,moundP=(0,0,0),keyDir=n_((-.45,.72,.62)),rimDir=n_((.8,.25,-.55)),spark=1.,
  bk=6.5,bkc=None,hat=(.95,.97,1.05),nguong=.75)   # bk: độ sáng đốm đèn nền; bkc: ép một màu; hat: màu hạt bay; nguong: mức bắt đầu lóa
WH,GO=(255,255,255),(255,205,84);KEM=(255,240,196);NAV=(0,6,30,190);DO_=(70,0,6,150)
TOI=dict(chu=[(KEM,GO,NAV),(WH,None,NAV)],nhan=(226,234,250),gia=((255,244,190),(255,205,70)),bong=NAV)
GIA=dict(chu=[(KEM,GO,DO_),(WH,None,DO_)],nhan=(255,222,214),gia=((255,244,170),(255,200,50)),bong=DO_)
_do=B((.75,.03,.03,1),(.90,.55,.16,1),(.75,.03,.03,0),(.93,.60,.20,1))
DEM=dict(base|TOI,pool=1.,skyTop=(.0015,.004,.016),skyHor=(.006,.014,.044),glowCol=(.010,.011,.028),keyCol=(.79,.75,.68),ambUp=(.41,.47,.60),ambDn=(.22,.23,.29),rimCol=(1.0,.55,.22),floorCol=(.36,.45,.66),shCol=(.0,.01,.05),floorY=-.97,mound=.06,envK=1.,
  nb=4,ball=B((-1.0,-.74,-.45,.27),(.98,-.70,-.75,.31),(.80,-.84,.42,.17),(-.72,-.86,.55,.14)),bcol=_do)
KET_=dict(floorY=-1.98,mound=0.,nb=6,ball=B((-1.02,-1.66,-.40,.33),(1.05,-1.68,-.60,.31),(.72,-1.82,.55,.17),(-.62,-1.84,.72,.14),(-1.35,-1.82,.5,.17),(1.22,-1.84,.35,.14)))
HONG=dict(base,skyTop=(.86,.44,.44),skyHor=(.98,.70,.66),glowCol=(.06,.16,.17),keyCol=(.74,.70,.66),ambUp=(.47,.47,.49),ambDn=(.34,.31,.32),rimCol=(.7,.62,.58),floorCol=(.84,.78,.79),shCol=(.0,.0,.02),floorY=-1.38,envK=.6,spark=.6,
  bk=.35,bkc=(1.,.9,.8),hat=(1.05,1.03,1.03),nguong=1.,
  nb=5,ball=B((-1.08,-1.06,-.5,.33),(1.02,-1.10,-.35,.29),(.62,-1.22,.55,.16),(-.55,-1.24,.75,.14),(1.25,-1.18,.55,.2)),bcol=B((.86,.58,.24,1),(.80,.80,.84,1),(.72,.03,.04,1),(.92,.92,.95,0),(.50,.68,.80,0)),
  chu=[((40,96,150),(24,70,120),(255,255,255,120)),((200,24,44),None,(255,255,255,150))],nhan=(90,60,70),gia=((214,16,40),(170,0,24)),bong=(255,255,255,120))
DO=dict(base|GIA,skyTop=(.12,.001,.005),skyHor=(.30,.004,.010),glowCol=(.30,.03,.03),keyCol=(.74,.70,.66),ambUp=(.46,.46,.48),ambDn=(.33,.27,.28),rimCol=(1.,.7,.55),floorCol=(.80,.72,.75),shCol=(.03,.0,.0),floorY=-2.55,envK=.8,spark=.6,
  bk=2.,bkc=(1.,.52,.16),hat=(1.05,1.0,1.0),nguong=1.,nb=0,ball=np.zeros((1,4)),bcol=np.zeros((1,4)))
# --- trung tính: hàng nào cũng hợp, không gắn mùa
_xam=dict(chu=[(WH,(214,220,232),(0,0,0,170)),((236,238,244),None,(0,0,0,170))],nhan=(214,218,228),gia=((255,250,236),(255,214,130)),bong=(0,0,0,170))
_ngoc=B((.86,.86,.88,0),(.80,.62,.40,1),(.90,.90,.92,0),(.80,.62,.40,1),(.86,.86,.88,0),(.90,.90,.92,0))
STOI=dict(DEM,**_xam,rough=0.,spark=0.,mound=0.,floorY=-1.005,skyTop=(.004,.004,.006),skyHor=(.030,.030,.036),glowCol=(.045,.043,.046),keyCol=(.78,.76,.73),ambUp=(.48,.49,.52),ambDn=(.24,.24,.26),rimCol=(.9,.8,.68),floorCol=(.10,.10,.115),shCol=(0,0,0),bcol=_ngoc[:4],hat=(1.,.86,.62),bk=3.2,bkc=(1.,.80,.56))
SSANG=dict(HONG,rough=0.,spark=0.,skyTop=(.62,.64,.68),skyHor=(.88,.89,.91),glowCol=(.10,.10,.10),floorCol=(.80,.80,.82),rimCol=(.6,.6,.62),bcol=_ngoc[:5],hat=(1.,.95,.86),bk=.18,
  chu=[((26,30,40),(52,58,72),(255,255,255,120)),((196,40,56),None,(255,255,255,150))],nhan=(70,74,84),gia=((214,16,40),(170,0,24)),bong=(255,255,255,120))
SGIA=dict(DO,**_xam,rough=0.,spark=0.,skyTop=(.003,.012,.030),skyHor=(.010,.045,.090),glowCol=(.02,.09,.15),rimCol=(.6,.8,1.),hat=(.9,.95,1.),bkc=(.55,.78,1.),bk=1.6)
# --- Tết: đỏ, vàng, cánh hoa đào và mai
_tet=B((.80,.04,.03,1),(.92,.60,.14,1),(.92,.60,.14,0),(.80,.04,.03,0),(.92,.60,.14,1),(.80,.04,.03,1))
TDO=dict(DEM,rough=0.,spark=0.,mound=0.,floorY=-1.005,skyTop=(.050,.001,.002),skyHor=(.16,.004,.006),glowCol=(.16,.022,.010),keyCol=(.78,.75,.70),ambUp=(.50,.46,.46),ambDn=(.30,.23,.23),rimCol=(1.,.72,.36),floorCol=(.34,.02,.02),shCol=(.01,0,0),bcol=_tet[:4],hat=(1.,.52,.60),bkc=(1.,.60,.20),bk=5.,
  chu=[(KEM,GO,DO_),(WH,None,DO_)],nhan=(255,226,206),bong=DO_)
TSANG=dict(HONG,rough=0.,spark=0.,skyTop=(.95,.66,.34),skyHor=(1.,.86,.62),glowCol=(.06,.12,.16),floorCol=(.92,.80,.62),bcol=_tet[:5],hat=(1.,.50,.58),
  chu=[((176,20,28),(140,8,18),(255,255,255,120)),((150,72,8),None,(255,255,255,150))])
CHU_DE={
 'giang-sinh':dict(canh={'mo-dau':DEM,'gioi-thieu':HONG,'gia':DO,'ket':dict(DEM,**KET_,bcol=B((.75,.03,.03,1),(.90,.55,.16,1),(.85,.86,.92,1),(.93,.60,.20,1),(.93,.93,.96,0),(.75,.03,.03,0)))},
   hat='tuyet',tung=True,nhac='jingle',den=None,dom=None),
 'trung-tinh':dict(canh={'mo-dau':STOI,'gioi-thieu':SSANG,'gia':SGIA,'ket':dict(STOI,**KET_,bcol=_ngoc)},hat='bui',tung=False,nhac='bright',
   den=[(1,.86,.66),(1,.92,.80),(.9,.94,1),(1,.80,.55),(.8,.88,1)],dom=[(1,.80,.56)]*5),
 'tet':dict(canh={'mo-dau':TDO,'gioi-thieu':TSANG,'gia':DO,'ket':dict(TDO,**KET_,bcol=_tet)},hat='canh-hoa',tung=False,nhac='warm',
   den=[(1,.62,.22),(1,.72,.35),(1,.5,.15),(1,.25,.12),(1,.8,.5)],dom=[(1,.58,.18),(1,.68,.30),(1,.50,.14),(1,.17,.10),(1,.80,.40)]),
}
