#include "ppg_rr.h"
#include <math.h>

static float median(float *a,int n)
{
    for(int i=0;i<n-1;i++)
        for(int j=i+1;j<n;j++)
            if(a[j]<a[i]) {
                float t=a[i];
                a[i]=a[j];
                a[j]=t;
            }

    return a[n/2];
}

bool ppg_rr_is_valid(
    const PPIResult *p,
    float rr)
{
    if(!p || !isfinite(rr))
        return false;

    /* 30-200 BPM physiological plausibility gate. */
    if(rr<300.0f || rr>2000.0f)
        return false;

    if(p->count<3)
        return true;

    float x[64];

    for(int i=0;i<p->count;i++)
        x[i]=p->values[i];

    float m=median(x,p->count);

    if(m<=0.0f)
        return false;

    return fabsf(rr-m)/m<=0.30f;
}

bool ppg_add_rr(PPIResult *p,float rr)
{
    if(!p)
        return false;

    if(!ppg_rr_is_valid(p,rr)) {
        if(p->rejected<255)
            p->rejected++;
        return false;
    }

    if(p->count<64) {
        p->values[p->count++]=rr;
    }
    else {
        for(int i=1;i<64;i++)
            p->values[i-1]=p->values[i];

        p->values[63]=rr;
    }

    float sum=0.0f;

    for(int i=0;i<p->count;i++)
        sum+=p->values[i];

    p->mean=sum/p->count;

    float x[64];

    for(int i=0;i<p->count;i++)
        x[i]=p->values[i];

    p->median=median(x,p->count);

    return true;
}