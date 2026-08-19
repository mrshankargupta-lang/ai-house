#pragma once
#include <stdint.h>
typedef struct {
    float mean_rr;
    float sdnn;
    float rmssd;
    float pnn50;
    float sd1;
    float sd2;
    uint16_t valid_intervals;
} HRVResult;
HRVResult ppg_hrv_calculate(const float*,uint16_t);
