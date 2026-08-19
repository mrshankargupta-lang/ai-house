cmake_minimum_required(VERSION 3.20)
project(PPGUniversal C)
set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

include_directories(${PROJECT_SOURCE_DIR}/core/include)

add_library(ppg_core STATIC
    core/src/ppg_module.c
    core/src/ppg_acquisition.c
    core/src/ppg_quality.c
    core/src/ppg_filter.c
    core/src/ppg_beat.c
    core/src/ppg_rr.c
    core/src/ppg_hrv.c
    core/src/ppg_spo2.c
    core/src/ppg_confidence.c
)

add_executable(ppg_test tests/test_ppg.c)
target_link_libraries(ppg_test ppg_core m)

enable_testing()
add_test(NAME PPGTests COMMAND ppg_test)
