#include <stdint.h>
#pragma once
#include <stdbool.h>
typedef struct {
    float ir_dc;
    float red_dc;
    float ir_ac;
    float red_ac;
    float quality;
    bool finger_present;
    bool clipped;
    bool saturated;
} PPGQuality;
PPGQuality ppg_quality_update(uint32_t red,uint32_t ir);



