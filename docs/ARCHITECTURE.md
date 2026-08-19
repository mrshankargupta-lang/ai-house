# Universal PPG / SpO2 / HRV module

Reference architectures:

- TPR-WLW/xiao-esp32c6-max30102-hrv
- BruceKe365/STM32F411-PPG-Pulse-Monitor

Design:

MAX30102
 -> RED + IR
 -> 100 Hz acquisition
 -> finger detection
 -> signal quality
 -> DC removal
 -> PPG filtering
 -> beat detection
 -> RR/PPI
 -> HR
 -> HRV

RED + IR
 -> AC/DC
 -> ratio-of-ratios
 -> calibration
 -> SpO2
 -> confidence

HRV metrics:

Mean RR
SDNN
RMSSD
pNN50
SD1
SD2

Important:

PPG-derived variability is PRV and should not automatically be
treated as equivalent to ECG-derived HRV.

The SpO2 equation currently present is only a research placeholder.
It is NOT clinical calibration.

The project is for research/prototyping and must be validated
against reference instruments before making medical claims.
