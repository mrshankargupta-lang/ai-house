#pragma once
typedef struct {
    float sensor;
    float waveform;
    float hr;
    float spo2;
    float hrv;
    float overall;
} PPGConfidence;
PPGConfidence ppg_confidence_calculate(float,float,float,float,float);
