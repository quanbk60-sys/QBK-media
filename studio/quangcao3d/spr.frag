#version 330
in vec4 vc; in float soft; flat in float an; out vec4 o; uniform float ringy, leaf;
void main(){ vec2 p=gl_PointCoord-.5; if(leaf>.5){ float c=cos(an),s=sin(an); p=mat2(c,-s,s,c)*p; p.x/=.35+.4*abs(sin(an*1.7)); } float r=length(p)*2.; float a=smoothstep(1.,1.-soft,r); a*=mix(1.,.72+.42*smoothstep(.55,.97,r),ringy*(1.-soft)); o=vec4(vc.rgb*vc.a*a,vc.a*a); }
