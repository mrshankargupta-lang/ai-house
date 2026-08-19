#pragma once
#include <stdint.h>
#include <stdbool.h>
typedef struct {
    float values[64];
    uint8_t count;
    float median;
    float mean;
    uint8_t rejected;
} PPIResult;
bool ppg_add_rr(PPIResult*,float);
bool ppg_rr_is_valid(const PPIResult*,float);
