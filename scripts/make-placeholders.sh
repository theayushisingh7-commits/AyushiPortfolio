#!/usr/bin/env bash
# Generates all placeholder media so every stage runs with no real assets.
# Requires ffmpeg on PATH (or FFMPEG env var pointing to the binary).
set -euo pipefail
cd "$(dirname "$0")/.."

FFMPEG="${FFMPEG:-ffmpeg}"
if ! command -v "$FFMPEG" >/dev/null 2>&1 && [ -x ./ffmpeg/bin/ffmpeg.exe ]; then
  FFMPEG=./ffmpeg/bin/ffmpeg.exe
fi

SCENES="home about skills experience projects memories contact"
# per-scene hue rotation + saturation so placeholders are visually distinct
HUES="0 200 45 130 15 280 35"
SATS="0.55 0.45 0.65 0.5 0.6 0.5 0.55"

mkdir -p public/media/video public/media/posters public/media/audio \
         public/media/interior public/media/photos/memories public/resume

i=0
for id in $SCENES; do
  hue=$(echo "$HUES" | cut -d' ' -f$((i+1)))
  sat=$(echo "$SATS" | cut -d' ' -f$((i+1)))
  # blurred test pattern -> soft moving color fields (placeholder scenery)
  vf="boxblur=14:2,hue=h=${hue}:s=${sat},noise=alls=6:allf=t,eq=brightness=-0.05"

  "$FFMPEG" -y -loglevel error -f lavfi \
    -i "testsrc2=s=1280x720:r=24:d=8" \
    -vf "$vf" -c:v libx264 -pix_fmt yuv420p -crf 30 -an \
    "public/media/video/${id}.mp4"

  "$FFMPEG" -y -loglevel error -f lavfi \
    -i "testsrc2=s=1280x720:r=24:d=8" \
    -vf "$vf" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -an \
    "public/media/video/${id}.webm"

  "$FFMPEG" -y -loglevel error -i "public/media/video/${id}.mp4" \
    -ss 1 -frames:v 1 -vf scale=1280:720 -c:v libwebp -quality 80 \
    "public/media/posters/${id}.webp"

  # ambience loop, 20s, per-scene noise color
  noise_color=$(echo "pink brown pink brown pink pink pink" | cut -d' ' -f$((i+1)))
  "$FFMPEG" -y -loglevel error -f lavfi \
    -i "anoisesrc=d=20:c=${noise_color}:a=0.04" \
    -af "lowpass=f=1200,volume=0.7" \
    -c:a libvorbis -q:a 3 "public/media/audio/ambience-${id}.ogg"
  "$FFMPEG" -y -loglevel error -f lavfi \
    -i "anoisesrc=d=20:c=${noise_color}:a=0.04" \
    -af "lowpass=f=1200,volume=0.7" \
    -c:a libmp3lame -b:a 96k "public/media/audio/ambience-${id}.mp3"
  i=$((i+1))
done

# rail loop: low pulsing hum approximating rail rhythm
"$FFMPEG" -y -loglevel error -f lavfi -i \
  "sine=frequency=70:duration=24,volume=0.35,tremolo=f=1.4:d=0.5" \
  -c:a libvorbis -q:a 3 public/media/audio/rail-loop.ogg
"$FFMPEG" -y -loglevel error -f lavfi -i \
  "sine=frequency=70:duration=24,volume=0.35,tremolo=f=1.4:d=0.5" \
  -c:a libmp3lame -b:a 96k public/media/audio/rail-loop.mp3

# fx sounds (ogg + mp3 fallback)
for fx in whistle whoosh brakes ui-tick; do
  case $fx in
    whistle) src="anoisesrc=d=1.5:c=white:a=0.15"; af="highpass=f=2000,volume=0.6";;
    whoosh)  src="anoisesrc=d=1.2:c=brown:a=0.3";  af="lowpass=f=900,volume=0.8";;
    brakes)  src="anoisesrc=d=2:c=pink:a=0.2";     af="highpass=f=3000,volume=0.5";;
    ui-tick) src="sine=frequency=1800:duration=0.08"; af="volume=0.4";;
  esac
  "$FFMPEG" -y -loglevel error -f lavfi -i "$src" -af "$af" -c:a libvorbis -q:a 4 "public/media/audio/${fx}.ogg"
  "$FFMPEG" -y -loglevel error -f lavfi -i "$src" -af "$af" -c:a libmp3lame -b:a 96k "public/media/audio/${fx}.mp3"
done

# tunnel clips: dark frame with moving light bars
for n in 1 2 3; do
  "$FFMPEG" -y -loglevel error -f lavfi -i "color=c=0x05060a:s=1280x720:r=24:d=5" -vf \
    "noise=alls=18:allf=t,drawbox=x='mod(t*380\,w+200)':y=ih*0.2:w=90:h=ih*0.6:color=0xd9b77e@0.55:t=fill,drawbox=x='mod(t*380\,w+700)':y=ih*0.55:w=70:h=ih*0.4:color=0x2fd6e6@0.35:t=fill" \
    -c:v libx264 -pix_fmt yuv420p -crf 30 -an "public/media/video/tunnel-${n}.mp4"
done

# grain tile + glass reflection placeholder
"$FFMPEG" -y -loglevel error -f lavfi -i "nullsrc=s=256x256:d=0.1" -vf \
  "noise=alls=60:allf=t,format=gray" -frames:v 1 -c:v libwebp -quality 80 \
  public/media/interior/grain.webp
"$FFMPEG" -y -loglevel error -f lavfi -i "color=c=0x111111:s=1280x720:d=0.1" -vf \
  "geq=r='255*0.06*exp(-pow((X-700)/300,2))':g='255*0.08*exp(-pow((X-600)/400,2))':b='255*0.12*exp(-pow((X-800)/350,2))',format=rgba" \
  -frames:v 1 -c:v libwebp -quality 80 public/media/interior/glass-reflection.webp

# memory photo placeholders: tinted gradients with label
FONT="C\\:/Windows/Fonts/arial.ttf"
i=0
for id in kyoto lisbon patagonia iceland moab banff queenstown marrakech; do
  "$FFMPEG" -y -loglevel error -f lavfi -i "color=c=0x334455:s=1600x1067:d=0.1" -vf \
    "noise=alls=12:allf=t,drawtext=fontfile='${FONT}':text='${id}':fontsize=64:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2" \
    -frames:v 1 -c:v libwebp -quality 80 "public/media/photos/memories/${id}.webp" 2>/dev/null || \
  "$FFMPEG" -y -loglevel error -f lavfi -i "color=c=0x334455:s=1600x1067:d=0.1" -vf "noise=alls=12:allf=t" \
    -frames:v 1 -c:v libwebp -quality 80 "public/media/photos/memories/${id}.webp"
  i=$((i+1))
done

# empty resume placeholder pdf note (real PDF is owner input)
if [ ! -f public/resume/resume.pdf ]; then
  printf '%%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj\n4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 100 700 Td (Resume - coming soon) Tj ET\nendstream\nendobj\ntrailer<</Root 1 0 R>>\n' > public/resume/resume.pdf
fi

echo "Placeholders generated."
