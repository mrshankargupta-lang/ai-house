#pragma once
#include "ppg_module.h"
typedef struct {
    PPGSample buffer[1024];
    uint16_t write_index;
    uint16_t read_index;
} PPGBuffer;
void ppg_buffer_init(PPGBuffer*);
bool ppg_buffer_push(PPGBuffer*,const PPGSample*);
bool ppg_buffer_pop(PPGBuffer*,PPGSample*);
