import math,numpy as np
from scipy import ndimage as nd
def samp(t,m,lon,lat,order=1):
    z,x0,y0=m; n=2**z*256; X=(lon+180)/360*n-x0*256-.5; Y=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-y0*256-.5
    return nd.map_coordinates(t,[np.repeat(Y[:,None],len(X),1),np.repeat(X[None],len(Y),0)],order=order,mode='nearest').astype(np.float32)
