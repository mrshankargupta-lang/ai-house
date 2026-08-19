#pragma once
typedef struct {
    float dc;
    float ac;
    float filtered;
    float dc_alpha;
    float filter_alpha;
} PPGFilter;
void ppg_filter_init(PPGFilter*,float,float);
float ppg_filter_process(PPGFilter*,float);
