#include "ppg.h"
#include <stdio.h>
#include <assert.h>
#include <math.h>

static void test_finger_detection(void)
{
    PPGState s;
    PPGResult r={0};

    ppg_init(&s);

    PPGSample x={
        .timestamp_ms=0,
        .red=50000,
        .ir=60000
    };

    ppg_process_sample(&s,&x,&r);

    assert(r.finger_present==true);
}

static void test_no_finger(void)
{
    PPGState s;
    PPGResult r={0};

    ppg_init(&s);

    PPGSample x={
        .timestamp_ms=0,
        .red=5000,
        .ir=5000
    };

    ppg_process_sample(&s,&x,&r);

    assert(r.finger_present==false);
    assert(r.overall_quality>=0.0f);
}

static void test_rr_validation(void)
{
    PPIResult p={0};

    assert(ppg_add_rr(&p,800.0f)==true);
    assert(ppg_add_rr(&p,810.0f)==true);
    assert(ppg_add_rr(&p,790.0f)==true);

    assert(ppg_rr_is_valid(&p,800.0f)==true);
    assert(ppg_rr_is_valid(&p,100.0f)==false);
    assert(ppg_rr_is_valid(&p,2500.0f)==false);
}

static void test_hrv_validation(void)
{
    float rr[8]={
        800,805,795,802,
        798,804,796,801
    };

    HRVResult h=
        ppg_hrv_calculate(rr,8);

    assert(h.valid_intervals==8);
    assert(h.mean_rr>0.0f);
    assert(h.sdnn>=0.0f);
    assert(h.rmssd>=0.0f);
}

static void test_spo2_ratio(void)
{
    SpO2Result s=
        ppg_spo2_calculate(
            50000.0f,
            60000.0f,
            1000.0f,
            1000.0f);

    assert(s.valid==true);
    assert(s.ratio>0.0f);
    assert(s.spo2>=70.0f);
    assert(s.spo2<=100.0f);
}

int main(void)
{
    test_finger_detection();
    test_no_finger();
    test_rr_validation();
    test_hrv_validation();
    test_spo2_ratio();

    printf("PPG extended tests PASSED\n");

    return 0;
}