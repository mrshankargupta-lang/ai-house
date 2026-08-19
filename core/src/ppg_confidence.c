#include "ppg_confidence.h"

static float clamp01(float x)
{
    if(x<0.0f) return 0.0f;
    if(x>1.0f) return 1.0f;
    return x;
}

PPGConfidence ppg_confidence_calculate(
    float sensor,
    float waveform,
    float hr,
    float spo2,
    float hrv)
{
    PPGConfidence c;

    c.sensor=clamp01(sensor);
    c.waveform=clamp01(waveform);
    c.hr=clamp01(hr);
    c.spo2=clamp01(spo2);
    c.hrv=clamp01(hrv);

    /*
       Equal weights are retained intentionally.
       They represent confidence aggregation, not clinical
       confidence calibration.
    */
    c.overall=
        (c.sensor+
         c.waveform+
         c.hr+
         c.spo2+
         c.hrv)/5.0f;

    return c;
}