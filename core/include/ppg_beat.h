#pragma once
#include <stdbool.h>
#include <stdint.h>

#define PPG_PEAK_MIN_INTERVAL_MS 300U
typedef struct {
    float threshold;
    float envelope;
    float previous;
    float current;
    uint32_t last_peak_ms;
    bool candidate;
} PPGBeatDetector;
void ppg_beat_init(PPGBeatDetector*);
bool ppg_beat_process(PPGBeatDetector*,float,uint32_t,uint32_t*);
