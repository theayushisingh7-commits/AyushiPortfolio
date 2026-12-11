#!/usr/bin/env bash
# Synthesizes all ambience beds + SFX with FFmpeg (license-free).
# Replace with real CC0 recordings later — filenames stay identical.
set -euo pipefail
cd "$(dirname "$0")/.."
FF="ffmpeg/bin/ffmpeg.exe"
OUT="public/media/audio"
TMP="/tmp/amb"
D=32   # ambience duration seconds
mkdir -p "$TMP"

enc() { # enc <tmp.wav|ogg> <name>  -> writes name.ogg + name.mp3
  local src=$1 name=$2
  $FF -y -v error -i "$src" -c:a libvorbis -q:a 4 "${TMP}/${name}.ogg"
  $FF -y -v error -i "${TMP}/${name}.ogg" -c:a libmp3lame -q:a 4 "${OUT}/${name}.mp3"
  mv "${TMP}/${name}.ogg" "${OUT}/${name}.ogg"
}

mix() { # mix <name> <layer1> <layer2> [layer3...]
  local name=$1; shift
  local ins=() fc=""
  local i=0
  for f in "$@"; do ins+=(-i "$f"); fc+="[$i]"; i=$((i+1)); done
  fc+="amix=inputs=${i}:duration=first:normalize=0,alimiter=limit=0.7"
  $FF -y -v error "${ins[@]}" -filter_complex "$fc" -ar 44100 -ac 2 "${TMP}/${name}.wav"
  enc "${TMP}/${name}.wav" "$name"
}

layer() { # layer <out.wav> <lavfi-source> <af-filter>
  $FF -y -v error -f lavfi -i "$2" -af "$3,alimiter=limit=0.7" -ar 44100 -ac 2 "$1"
}

# ---------- 7 ambience beds (each = 2-3 layers) ----------

# home — dawn station: soft breeze + faint warm hum
layer $TMP/home-wind.wav "anoisesrc=color=brown:duration=${D}:amplitude=0.6" \
  "highpass=f=60,lowpass=f=500,bandpass=f=320:w=1.2,tremolo=f=0.1:d=0.6,volume=0.16"
layer $TMP/home-hum.wav "sine=f=75:d=${D}" "volume=0.015"
mix ambience-home $TMP/home-wind.wav $TMP/home-hum.wav

# about — snowy dusk: howling wind + low rumble
layer $TMP/about-wind.wav "anoisesrc=color=pink:duration=${D}:amplitude=0.6" \
  "highpass=f=60,bandpass=f=480:w=1.4,tremolo=f=0.11:d=0.7,lowpass=f=4000,volume=0.20"
layer $TMP/about-rumble.wav "anoisesrc=color=brown:duration=${D}:amplitude=0.4" \
  "lowpass=f=180,volume=0.10"
mix ambience-about $TMP/about-wind.wav $TMP/about-rumble.wav

# skills — tropical midday: slow surf + bright air
layer $TMP/skills-surf.wav "anoisesrc=color=pink:duration=${D}:amplitude=0.55" \
  "bandpass=f=650:w=0.9,tremolo=f=0.1:d=0.65,lowpass=f=3500,volume=0.20"
layer $TMP/skills-air.wav "anoisesrc=color=white:duration=${D}:amplitude=0.3" \
  "highpass=f=5000,lowpass=f=12000,volume=0.015"
mix ambience-skills $TMP/skills-surf.wav $TMP/skills-air.wav

# experience — morning terraces: gentle wind + soft shimmer
layer $TMP/exp-wind.wav "anoisesrc=color=pink:duration=${D}:amplitude=0.6" \
  "highpass=f=60,bandpass=f=360:w=1.1,tremolo=f=0.1:d=0.5,lowpass=f=4000,volume=0.15"
layer $TMP/exp-shimmer.wav "sine=f=1244:d=${D}" "volume=0.004,tremolo=f=0.4:d=0.5"
layer $TMP/exp-shimmer2.wav "sine=f=1864:d=${D}" "volume=0.003,tremolo=f=0.33:d=0.5"
mix ambience-experience $TMP/exp-wind.wav $TMP/exp-shimmer.wav $TMP/exp-shimmer2.wav

# projects — desert golden hour: warm dusty wind, low
layer $TMP/proj-wind.wav "anoisesrc=color=brown:duration=${D}:amplitude=0.6" \
  "highpass=f=60,lowpass=f=400,bandpass=f=260:w=1.0,tremolo=f=0.1:d=0.55,volume=0.18"
mix ambience-projects $TMP/proj-wind.wav

# memories — rainy neon night: rain hiss + city hum + low rumble
layer $TMP/mem-rain.wav "anoisesrc=color=white:duration=${D}:amplitude=0.5" \
  "highpass=f=1400,lowpass=f=10000,volume=0.10"
layer $TMP/mem-hum.wav "sine=f=55:d=${D}" "volume=0.008"
layer $TMP/mem-hum2.wav "sine=f=110:d=${D}" "volume=0.006"
layer $TMP/mem-rumble.wav "anoisesrc=color=brown:duration=${D}:amplitude=0.4" \
  "lowpass=f=160,volume=0.08"
mix ambience-memories $TMP/mem-rain.wav $TMP/mem-hum.wav $TMP/mem-hum2.wav $TMP/mem-rumble.wav

# contact — night station: light drizzle + warm lamp hum + soft wind
layer $TMP/con-drizzle.wav "anoisesrc=color=white:duration=${D}:amplitude=0.35" \
  "highpass=f=2500,lowpass=f=11000,volume=0.045"
layer $TMP/con-hum.wav "sine=f=70:d=${D}" "volume=0.010"
layer $TMP/con-hum2.wav "sine=f=140:d=${D}" "volume=0.005"
layer $TMP/con-wind.wav "anoisesrc=color=pink:duration=${D}:amplitude=0.4" \
  "bandpass=f=400:w=1.2,tremolo=f=0.1:d=0.5,volume=0.06"
mix ambience-contact $TMP/con-drizzle.wav $TMP/con-hum.wav $TMP/con-hum2.wav $TMP/con-wind.wav

# ---------- rail loop (4s rhythmic clack + rumble) ----------
layer $TMP/rail-rumble.wav "anoisesrc=color=brown:duration=4:amplitude=0.5" \
  "lowpass=f=140,volume=0.5"
# thump = two short low thuds 0.34s apart, padded to 4s loop
$FF -y -v error -f lavfi -i "sine=f=68:d=0.18" -af "afade=t=out:st=0.04:d=0.14,volume=0.9" -ar 44100 -ac 2 ${TMP}/h1.wav
$FF -y -v error -f lavfi -i "sine=f=68:d=0.18" -af "afade=t=out:st=0.04:d=0.14,volume=0.9,adelay=340|340" -ar 44100 -ac 2 ${TMP}/h2.wav
$FF -y -v error -i ${TMP}/h1.wav -i ${TMP}/h2.wav -filter_complex "[0][1]amix=inputs=2:normalize=0,apad,atrim=duration=4,lowpass=f=200,alimiter=limit=0.7" -ar 44100 -ac 2 ${TMP}/rail-thump.wav
mix rail-loop $TMP/rail-rumble.wav $TMP/rail-thump.wav

# ---------- one-shot SFX ----------
enc_sfx() { # enc_sfx <lavfi-args...> -- last arg is af filter, out name fixed by caller pattern
  :
}

# whistle — two-tone distant horn, 2.2s
$FF -y -v error -f lavfi -i "sine=f=494:d=2.2" -f lavfi -i "sine=f=622:d=2.2" \
  -filter_complex "[0][1]amix=inputs=2:normalize=0,afade=t=in:st=0:d=0.25,afade=t=out:st=1.7:d=0.5,volume=0.35,alimiter=limit=0.8" \
  -ar 44100 -ac 2 ${TMP}/whistle.wav && enc ${TMP}/whistle.wav whistle

# whoosh — soft noise swell for transitions, 1.3s
layer ${TMP}/whoosh.wav "anoisesrc=color=pink:duration=1.3:amplitude=0.6" \
  "bandpass=f=900:w=1.6,afade=t=in:st=0:d=0.5,afade=t=out:st=0.8:d=0.5,volume=0.3"
enc ${TMP}/whoosh.wav whoosh

# brakes — short descending squeal, 0.9s
layer ${TMP}/brakes.wav "sine=f=1150:d=0.9" \
  "vibrato=f=30:d=0.02,afade=t=in:st=0:d=0.05,afade=t=out:st=0.6:d=0.3,asetrate=44100*0.85,aresample=44100,volume=0.22"
enc ${TMP}/brakes.wav brakes

# ui-tick — soft UI click, 0.06s
layer ${TMP}/uitick.wav "sine=f=1900:d=0.06" \
  "afade=t=out:st=0.01:d=0.05,volume=0.3"
enc ${TMP}/uitick.wav ui-tick

echo "ALL AUDIO DONE"
