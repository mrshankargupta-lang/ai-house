#pragma once
#include <stdint.h>
#include <stdbool.h>
#include "ppg_beat.h"
#ifdef __cplusplus
extern "C" {
#endif

#define PPG_SAMPLE_RATE_HZ 100
#define PPG_MAX_RR 64

typedef struct {
    uint32_t timestamp_ms;
    uint32_t red;
    uint32_t ir;
} PPGSample;

typedef struct {
    float hr_bpm;
    float spo2_percent;
    float mean_rr_ms;
    float sdnn_ms;
    float rmssd_ms;
    float pnn50_percent;
    float sd1_ms;
    float sd2_ms;
    float sensor_quality;
    float waveform_quality;
    float spo2_quality;
    float overall_quality;
    bool finger_present;
    bool hr_valid;
    bool spo2_valid;
    bool hrv_valid;
} PPGResult;

typedef struct {
    float dc_red;
    float dc_ir;
    float filtered_ir;
    float previous_filtered;
    float previous_previous_filtered;
    uint32_t last_peak_ms;
    float rr[PPG_MAX_RR];
    uint16_t rr_count;
    float red_ac;
    float ir_ac;
    float signal_quality;
    uint32_t spo2_window_samples;
    PPGBeatDetector beat;

} PPGState;

void ppg_init(PPGState *s);
void ppg_process_sample(PPGState *s,const PPGSample *sample,PPGResult *result);
void ppg_calculate_hrv(const PPGState *s,PPGResult *result);
void ppg_calculate_spo2(const PPGState *s,PPGResult *result);

#ifdef __cplusplus
}
#endif
