#include "ppg_hrv.h"
#include <math.h>

HRVResult ppg_hrv_calculate(
    const float *rr,
    uint16_t n)
{
    HRVResult r={0};

    /*
       Two intervals are mathematically enough for some
       calculations, but not enough for a useful HRV window.
       Require at least 8 valid intervals here.
    */
    if(!rr || n<8)
        return r;

    for(uint16_t i=0;i<n;i++) {
        if(!isfinite(rr[i]) ||
           rr[i]<300.0f ||
           rr[i]>2000.0f)
            return r;
    }

    double sum=0.0;

    for(uint16_t i=0;i<n;i++)
        sum+=rr[i];

    r.mean_rr=(float)(sum/n);

    double var=0.0;

    for(uint16_t i=0;i<n;i++) {
        double d=rr[i]-r.mean_rr;
        var+=d*d;
    }

    r.sdnn=(float)sqrt(var/(n-1));

    double diff2=0.0;
    int nn50=0;

    for(uint16_t i=1;i<n;i++) {

        double d=rr[i]-rr[i-1];

        diff2+=d*d;

        if(fabs(d)>50.0)
            nn50++;
    }

    r.rmssd=(float)sqrt(diff2/(n-1));

    r.pnn50=
        100.0f*(float)nn50/(float)(n-1);

    r.sd1=
        r.rmssd/sqrtf(2.0f);

    r.sd2=
        sqrtf(fmaxf(
            0.0f,
            2.0f*r.sdnn*r.sdnn -
            0.5f*r.rmssd*r.rmssd));

    r.valid_intervals=n;

    return r;
}