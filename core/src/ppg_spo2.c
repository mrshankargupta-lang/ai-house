#include "ppg_spo2.h"
#include <math.h>

/*
 * Research-only placeholder.
 *
 * The ratio-of-ratios calculation is separated from any claim
 * of clinical calibration.
 *
 * A real calibration must be established experimentally against
 * an appropriate reference system.
 */

SpO2Result ppg_spo2_calculate(
    float rd,
    float id,
    float ra,
    float ia)
{
    SpO2Result s={0};

    if(rd<=0.0f ||
       id<=0.0f ||
       ra<=0.0f ||
       ia<=0.0f)
        return s;

    float rr=(ra/rd)/(ia/id);

    if(!isfinite(rr) ||
       rr<=0.0f ||
       rr>2.5f)
        return s;

    s.ratio=rr;

    /* Research placeholder only. */
    s.spo2=110.0f-25.0f*rr;

    if(s.spo2<70.0f)
        s.spo2=70.0f;

    if(s.spo2>100.0f)
        s.spo2=100.0f;

    s.quality=1.0f;
    s.valid=true;

    return s;
}