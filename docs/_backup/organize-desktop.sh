#!/bin/bash
# Mac Desktop'dagi FAYLLARNI turi bo'yicha papkalarga ajratadi. Hech narsa o'chirilmaydi, ustidan yozilmaydi.
#   bash organize-desktop.sh            → faqat ko'rsatadi (nima qayerga ko'chishi), hech narsa o'zgarmaydi
#   bash organize-desktop.sh --apply    → ko'chiradi va qaytarish uchun jurnal yozadi
#   bash organize-desktop.sh --undo     → oxirgi ko'chirishni qaytaradi
# Tegmaydi: papkalar, .app dasturlari, yashirin fayllar, alias/yorliqlar.
set -u
DESK="$HOME/Desktop"; LOG="$DESK/.tartib-jurnal.tsv"
MODE="${1:-dry}"

if [ "$MODE" = "--undo" ]; then
  [ -f "$LOG" ] || { echo "Jurnal yo'q — qaytaradigan narsa yo'q."; exit 0; }
  while IFS=$'\t' read -r from to; do
    if [ -e "$to" ] && [ ! -e "$from" ]; then mv -n "$to" "$from" && echo "Qaytarildi: $(basename "$from")"; fi
  done < "$LOG"
  mv "$LOG" "$LOG.bajarilgan"; exit 0
fi

cat_for() {
  case "$(echo "$1" | tr 'A-Z' 'a-z')" in
    jpg|jpeg|png|gif|heic|webp|svg|bmp|tiff|raw|psd|ai) echo "Rasmlar";;
    mp4|mov|avi|mkv|webm|m4v) echo "Videolar";;
    mp3|wav|m4a|aac|flac|ogg) echo "Audio";;
    pdf) echo "PDF";;
    doc|docx|pages|txt|rtf|odt|md) echo "Hujjatlar";;
    xls|xlsx|numbers|csv|ods) echo "Jadvallar";;
    ppt|pptx|key|odp) echo "Taqdimotlar";;
    zip|rar|7z|tar|gz|tgz|bz2) echo "Arxivlar";;
    dmg|pkg|iso) echo "Ornatuvchilar";;
    py|js|ts|html|css|json|sh|java|swift|kt|c|cpp|go|rb|php|sql|yml|yaml|xml|ipynb|bundle) echo "Kod";;
    *) echo "Boshqa";;
  esac
}

[ "$MODE" = "--apply" ] && : > "$LOG"
n=0
for f in "$DESK"/*; do
  [ -f "$f" ] || continue
  [ -L "$f" ] && continue
  name="$(basename "$f")"
  case "$name" in .*|*.alias|*.webloc|*.inetloc|*.localized) continue;; esac
  ext="${name##*.}"; [ "$ext" = "$name" ] && ext=""
  dest="$DESK/$(cat_for "$ext")"; target="$dest/$name"
  i=1; while [ -e "$target" ]; do target="$dest/${name%.*}-$i${ext:+.$ext}"; i=$((i+1)); done
  n=$((n+1))
  if [ "$MODE" = "--apply" ]; then
    mkdir -p "$dest" && mv -n "$f" "$target" && printf '%s\t%s\n' "$f" "$target" >> "$LOG"
    echo "Ko'chirildi: $name → $(basename "$dest")/"
  else
    echo "[ko'rsatish] $name → $(basename "$dest")/"
  fi
done
echo "---"
if [ "$MODE" = "--apply" ]; then echo "$n ta fayl ko'chirildi. Qaytarish: bash organize-desktop.sh --undo"
else echo "$n ta fayl ko'chiriladi. Hech narsa o'zgarmadi. Rozi bo'lsangiz: bash organize-desktop.sh --apply"; fi
