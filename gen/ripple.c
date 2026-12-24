// Increspature della sabbia: modello di Nishimori e Ouchi (saltazione piu scivolamento), griglia periodica.
// uso: ripple N iterazioni L0 b D q seme uscita.raw
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
static unsigned s=1;static inline float rf(void){s^=s<<13;s^=s>>17;s^=s<<5;return (s&0xffffff)/16777216.f;}
int main(int c,char**v){int N=atoi(v[1]),T=atoi(v[2]);float L0=atof(v[3]),b=atof(v[4]),D=atof(v[5]),q=atof(v[6]);s=atoi(v[7]);
 float*h=malloc(4*N*N),*g=malloc(4*N*N);for(int i=0;i<N*N;i++)h[i]=rf()*.2f;
 for(int t=0;t<T;t++){
  memcpy(g,h,4*N*N);
  for(int y=0;y<N;y++)for(int x=0;x<N;x++){int i=y*N+x;float hx=h[i];
    // i granelli partono piu facilmente dal lato esposto al vento
    float up=h[y*N+((x-1+N)%N)],dn=h[y*N+((x+1)%N)];float sl=(dn-up)*.5f;float qq=q*(1.f+1.2f*tanhf(sl*1.5f));if(qq<0)qq=0;
    float L=L0+b*hx+(rf()-.5f)*1.2f;if(L<1)L=1;float X=x+L;int a=(int)X;float f=X-a;
    g[i]-=qq;g[y*N+(a%N)]+=qq*(1-f);g[y*N+((a+1)%N)]+=qq*f;}
  for(int y=0;y<N;y++){int ym=((y-1+N)%N)*N,yp=((y+1)%N)*N,y0=y*N;for(int x=0;x<N;x++){int xm=(x-1+N)%N,xp=(x+1)%N;
    float a=(g[y0+xm]+g[y0+xp])*.12f+(g[ym+x]+g[yp+x])*.22f+(g[ym+xm]+g[ym+xp]+g[yp+xm]+g[yp+xp])*.08f;h[y0+x]=g[y0+x]+D*(a-g[y0+x]);}}
 }
 double m=0;for(int i=0;i<N*N;i++)m+=h[i];m/=N*N;double sd=0;for(int i=0;i<N*N;i++){h[i]-=m;sd+=h[i]*h[i];}sd=sqrt(sd/(N*N));for(int i=0;i<N*N;i++)h[i]/=sd;fprintf(stderr,"dev %f\n",sd);
 FILE*f=fopen(v[8],"wb");fwrite(h,4,N*N,f);fclose(f);return 0;}
