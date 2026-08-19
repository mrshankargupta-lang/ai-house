#include <stdint.h>
#include "ppg_quality.h"

PPGQuality ppg_quality_update(uint32_t red,uint32_t ir)
{
    PPGQuality q={0};

    q.ir_dc=(float)ir;
    q.red_dc=(float)red;

    q.finger_present = ir > 10000U;

    /*
       18-bit MAX3010x-style upper bound.
       This is a range check, not a medical quality criterion.
    */
    q.saturated = ir >= 262143U || red >= 262143U;
    q.clipped = q.saturated;

    if(!q.finger_present) {
        q.quality=0.0f;
    }
    else if(q.saturated) {
        q.quality=0.0f;
    }
    else if(ir < 15000U) {
        q.quality=0.25f;
    }
    else {
        q.quality=1.0f;
    }

    return q;
}