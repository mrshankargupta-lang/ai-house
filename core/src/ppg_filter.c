#include "ppg_filter.h"

void ppg_filter_init(PPGFilter *f,float da,float fa)
{
    if(!f) return;

    f->dc=0.0f;
    f->ac=0.0f;
    f->filtered=0.0f;

    f->dc_alpha=da;
    f->filter_alpha=fa;
}

float ppg_filter_process(PPGFilter *f,float x)
{
    if(!f) return 0.0f;

    f->dc += f->dc_alpha*(x-f->dc);

    f->ac=x-f->dc;

    f->filtered +=
        f->filter_alpha*
        (f->ac-f->filtered);

    return f->filtered;
}