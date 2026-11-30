#!/bin/sh
# 노아 님 목소리 후처리 (57편까지 쓰던 방식 — 2026-11-30 노아 님 확정: 잡음제거·쉼 줄이기 하는 voice-clean.py 대신 이걸 씀)
# 원본 그대로 + 저역 정리(90Hz) + 또렷하게(3kHz 부근 +3dB) + 음량 맞춤(-14 LUFS). 길이·타이밍은 그대로라 timings.json 을 그대로 써요.
# 사용: sh tools/voice-eq.sh 입력.wav 출력.wav
ffmpeg -loglevel error -y -i "$1" -af "highpass=f=90,equalizer=f=3000:t=o:w=2:g=3,loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 1 "$2"
