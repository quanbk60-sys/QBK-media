#version 330
in vec4 a; in vec4 c; uniform vec3 cp; uniform mat3 cr; uniform float th,focus,coc,H,asp; out vec4 vc; out float soft; flat out float an;
void main(){ an=a.x*5.+a.y*4.+a.z*9.; vec3 v=transpose(cr)*(a.xyz-cp); float z=-v.z; if(z<.25){gl_Position=vec4(9,9,9,1);gl_PointSize=1.;vc=vec4(0);return;}
 vec2 p=v.xy/(z*th); gl_Position=vec4(p.x/asp,p.y,0,1); float r0=a.w/(z*th)*.5*H; float cf=coc*abs(1./focus-1./z)/th*.5*H; float r=sqrt(r0*r0+cf*cf)+.9;
 gl_PointSize=min(r*2.,1000.); vc=vec4(c.rgb,c.a*min(1.,(r0*r0+.8)/(r*r))); soft=clamp(1.4/r+ (r0/r)*.55,.03,1.); }
