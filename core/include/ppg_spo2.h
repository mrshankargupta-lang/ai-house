#pragma once
#include <stdbool.h>
typedef struct {
    float red_dc;
    float ir_dc;
    float red_ac;
    float ir_ac;
    float ratio;
    float spo2;
    float quality;
    bool valid;
} SpO2Result;
SpO2Result ppg_spo2_calculate(float,float,float,float);
