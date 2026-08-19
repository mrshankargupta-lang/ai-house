#include "ppg_acquisition.h"
#include <string.h>
void ppg_buffer_init(PPGBuffer *b){memset(b,0,sizeof(*b));}
bool ppg_buffer_push(PPGBuffer *b,const PPGSample *s)
{
    uint16_t n=(b->write_index+1)%1024;
    if(n==b->read_index)return false;
    b->buffer[b->write_index]=*s;
    b->write_index=n;
    return true;
}
bool ppg_buffer_pop(PPGBuffer *b,PPGSample *s)
{
    if(b->read_index==b->write_index)return false;
    *s=b->buffer[b->read_index];
    b->read_index=(b->read_index+1)%1024;
    return true;
}
