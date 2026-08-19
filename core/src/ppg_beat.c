#include "ppg_beat.h"
#include <math.h>

void ppg_beat_init(PPGBeatDetector *d)
{
    if(!d) return;

    d->threshold = 0.0f;
    d->envelope = 0.0f;
    d->previous = 0.0f;
    d->current = 0.0f;
    d->last_peak_ms = 0;
    d->candidate = false;
}

bool ppg_beat_process(
    PPGBeatDetector *d,
    float x,
    uint32_t t,
    uint32_t *peak)
{
    if(!d || !isfinite(x))
        return false;

    d->previous = d->current;
    d->current = x;

    float ax = fabsf(x);

    d->envelope =
        0.995f * d->envelope +
        0.005f * ax;

    /*
       Adaptive threshold follows the current pulsatile
       envelope rather than using a fixed ADC threshold.
    */
    float adaptive =
        0.30f * d->envelope;

    d->threshold =
        0.90f * d->threshold +
        0.10f * adaptive;

    bool peak_candidate =
        d->previous > d->current &&
        d->previous > 0.0f &&
        d->previous > d->threshold;

    if(!peak_candidate)
        return false;

    if(d->last_peak_ms != 0 &&
       (uint32_t)(t - d->last_peak_ms) <
       PPG_PEAK_MIN_INTERVAL_MS)
        return false;

    d->last_peak_ms = t;
    d->candidate = true;

    if(peak)
        *peak = t;

    return true;
}