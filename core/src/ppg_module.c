#include "ppg_module.h"
#include "ppg_spo2.h"
#include "ppg_hrv.h"
#include <string.h>
#include <math.h>

void ppg_init(PPGState *s)
{
    if(!s) return;

    memset(s,0,sizeof(*s));

    ppg_beat_init(&s->beat);
}

void ppg_process_sample(
    PPGState *s,
    const PPGSample *sample,
    PPGResult *r)
{
    if(!s || !sample || !r)
        return;

    /*
       --------------------------------------------------------
       1. DC estimation
       --------------------------------------------------------
    */

    if(s->dc_ir==0.0f)
        s->dc_ir=(float)sample->ir;
    else
        s->dc_ir+=
            0.02f*((float)sample->ir-s->dc_ir);

    if(s->dc_red==0.0f)
        s->dc_red=(float)sample->red;
    else
        s->dc_red+=
            0.02f*((float)sample->red-s->dc_red);

    /*
       --------------------------------------------------------
       2. AC extraction
       --------------------------------------------------------
    */

    s->filtered_ir=
        (float)sample->ir-s->dc_ir;

    float filtered_red=
        (float)sample->red-s->dc_red;

    s->ir_ac=
        0.98f*s->ir_ac+
        0.02f*fabsf(s->filtered_ir);

    s->red_ac=
        0.98f*s->red_ac+
        0.02f*fabsf(filtered_red);

    s->spo2_window_samples++;

    /*
       --------------------------------------------------------
       3. Signal quality / contact
       --------------------------------------------------------
    */

    r->finger_present=
        sample->ir>10000U;

    float slew=
        fabsf(
            s->filtered_ir-
            s->previous_filtered);

    if(!r->finger_present) {
        s->signal_quality=0.0f;
    }
    else if(sample->ir>=262143U ||
            sample->red>=262143U) {
        s->signal_quality=0.0f;
    }
    else if(slew>10000.0f) {
        s->signal_quality=0.0f;
    }
    else {
        s->signal_quality=
            s->ir_ac>100.0f ? 1.0f : 0.0f;
    }

    s->previous_previous_filtered=
        s->previous_filtered;

    s->previous_filtered=
        s->filtered_ir;

    r->sensor_quality=
        s->signal_quality;

    r->waveform_quality=
        s->signal_quality;

    /*
       --------------------------------------------------------
       4. Beat detection
       --------------------------------------------------------
    */

    uint32_t peak=0;

    if(s->signal_quality>0.0f &&
       ppg_beat_process(
           &s->beat,
           s->filtered_ir,
           sample->timestamp_ms,
           &peak)) {

        if(s->last_peak_ms!=0) {

            uint32_t delta=
                peak-s->last_peak_ms;

            if(delta>=300U &&
               delta<=2000U &&
               s->rr_count<PPG_MAX_RR) {

                s->rr[s->rr_count++]=
                    (float)delta;
            }
        }

        s->last_peak_ms=peak;
    }

    /*
       --------------------------------------------------------
       5. HR
       --------------------------------------------------------
    */

    if(s->rr_count>0) {

        float sum=0.0f;

        for(uint16_t i=0;i<s->rr_count;i++)
            sum+=s->rr[i];

        r->mean_rr_ms=
            sum/(float)s->rr_count;

        if(r->mean_rr_ms>0.0f) {

            r->hr_bpm=
                60000.0f/r->mean_rr_ms;

            r->hr_valid=
                r->hr_bpm>=30.0f &&
                r->hr_bpm<=200.0f;
        }
    }

    /*
       --------------------------------------------------------
       6. HRV
       --------------------------------------------------------
    */

    if(s->rr_count>=8) {

        HRVResult h=
            ppg_hrv_calculate(
                s->rr,
                s->rr_count);

        if(h.valid_intervals>=8) {

            r->mean_rr_ms=h.mean_rr;
            r->sdnn_ms=h.sdnn;
            r->rmssd_ms=h.rmssd;
            r->pnn50_percent=h.pnn50;
            r->sd1_ms=h.sd1;
            r->sd2_ms=h.sd2;
            r->hrv_valid=true;
        }
    }

    /*
       --------------------------------------------------------
       7. SpO2
       --------------------------------------------------------
       Requires a warm-up window before reporting.
       Calibration remains research-only.
       --------------------------------------------------------
    */

    if(s->spo2_window_samples>=100 &&
       s->signal_quality>0.0f) {

        SpO2Result o=
            ppg_spo2_calculate(
                s->dc_red,
                s->dc_ir,
                s->red_ac,
                s->ir_ac);

        if(o.valid) {
            r->spo2_percent=o.spo2;
            r->spo2_quality=o.quality;
            r->spo2_valid=true;
        }
    }

    /*
       Overall quality is conservative:
       it reflects actual signal validity rather than simply
       assigning 1.0 to every calculated metric.
    */

    float q_sensor=
        r->finger_present ?
        s->signal_quality : 0.0f;

    float q_wave=
        s->signal_quality;

    float q_hr=
        r->hr_valid ? 1.0f : 0.0f;

    float q_spo2=
        r->spo2_valid ?
        r->spo2_quality : 0.0f;

    float q_hrv=
        r->hrv_valid ? 1.0f : 0.0f;

    r->overall_quality=
        (q_sensor+
         q_wave+
         q_hr+
         q_spo2+
         q_hrv)/5.0f;
}

/*
   Legacy API retained for compatibility.
   Main processing now uses ppg_hrv_calculate().
*/
void ppg_calculate_hrv(
    const PPGState *s,
    PPGResult *r)
{
    if(!s || !r || s->rr_count<8) {
        if(r) r->hrv_valid=false;
        return;
    }

    HRVResult h=
        ppg_hrv_calculate(
            s->rr,
            s->rr_count);

    if(h.valid_intervals<8) {
        r->hrv_valid=false;
        return;
    }

    r->mean_rr_ms=h.mean_rr;
    r->sdnn_ms=h.sdnn;
    r->rmssd_ms=h.rmssd;
    r->pnn50_percent=h.pnn50;
    r->sd1_ms=h.sd1;
    r->sd2_ms=h.sd2;
    r->hrv_valid=true;
}

/*
   Legacy API retained for compatibility.
*/
void ppg_calculate_spo2(
    const PPGState *s,
    PPGResult *r)
{
    if(!s || !r)
        return;

    if(s->spo2_window_samples<100)
        return;

    SpO2Result o=
        ppg_spo2_calculate(
            s->dc_red,
            s->dc_ir,
            s->red_ac,
            s->ir_ac);

    if(!o.valid)
        return;

    r->spo2_percent=o.spo2;
    r->spo2_quality=o.quality;
    r->spo2_valid=true;
}