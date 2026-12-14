#!/bin/bash
# Makes a new UEFN project folder for RELOAD RUMBLE.
# UEFN can only make a project in its own window. This script copies the
# layout of a project that UEFN made for you, so the files are valid.
#
# Use:
#   tools/new_project.sh "/c/Users/You/Documents/Fortnite Projects/RapidHub" ReloadRumble
#
# Arg 1: an existing UEFN project folder, used as the model. Do not change it.
# Arg 2: the name of the new project. Letters, numbers and _ only.

set -e

TEMPLATE="$1"
NAME="$2"

if [ -z "$TEMPLATE" ] || [ -z "$NAME" ]; then
  echo "Use: tools/new_project.sh <template project folder> <NewName>"
  exit 1
fi

if ! echo "$NAME" | grep -qE '^[A-Za-z0-9_]+$'; then
  echo "Name '$NAME' is not valid. Use letters, numbers and _ only."
  exit 1
fi

TEMPLATE="${TEMPLATE%/}"
if [ ! -f "$TEMPLATE/$NAME.uefnproject" ] && ! ls "$TEMPLATE"/*.uefnproject >/dev/null 2>&1; then
  echo "No .uefnproject file in '$TEMPLATE'. Give an existing UEFN project folder."
  exit 1
fi
OLD_PROJ=$(ls "$TEMPLATE"/*.uefnproject | head -1)
OLD_NAME=$(basename "$OLD_PROJ" .uefnproject)
OLD_PLUGIN=$(ls "$TEMPLATE"/*.uplugin | head -1)
OLD_MODULE=$(basename "$OLD_PLUGIN" .uplugin)

DEST="$(dirname "$TEMPLATE")/$NAME"
if [ -e "$DEST" ]; then
  echo "'$DEST' already exists. Stop."
  exit 1
fi

# New random IDs. UEFN makes these itself; plain random hex is enough.
hex() { "$FREEBUFF_BUN" -e 'console.log(crypto.randomUUID())'; }
PROJECT_ID=$(hex)
MODULE_ID=$(hex)

mkdir -p "$DEST/Content" "$DEST/Resources"

# Copy the small template files and swap the names and IDs.
cp "$OLD_PROJ" "$DEST/$NAME.uefnproject"
cp "$OLD_PLUGIN" "$DEST/$MODULE_ID.uplugin"
cp -n "$TEMPLATE/Resources/Icon128.png" "$DEST/Resources/" 2>/dev/null || true

escape() { echo "$1" | sed 's/[][\.*^$/]/\\&/g'; }

sed -i \
  -e "s/\"title\": \"$(escape "$OLD_NAME")\"/\"title\": \"$NAME\"/" \
  -e "s/\"projectId\": \"[^\"]*\"/\"projectId\": \"$PROJECT_ID\"/" \
  -e "s/$OLD_MODULE/$MODULE_ID/g" \
  "$DEST/$NAME.uefnproject"

sed -i \
  -e "s/\"FriendlyName\": \"$(escape "$OLD_NAME")\"/\"FriendlyName\": \"$NAME\"/" \
  -e "s/\"VersePath\": \"[^\"]*\"/\"VersePath\": \"\/invaliddomain\/$NAME\"/" \
  -e "s/\"UGCLocalizationTargetName\": \"$(escape "$OLD_NAME")\"/\"UGCLocalizationTargetName\": \"$NAME\"/" \
  "$DEST/$MODULE_ID.uplugin"

# The game and the course. Copy every Verse file in the folder.
cp Verse/ReloadRumble/*.verse "$DEST/Content/"
mkdir -p "$DEST/Content/Developers"
touch "$DEST/.loreignore"

echo "Made: $DEST"
echo "  $NAME.uefnproject"
echo "  $MODULE_ID.uplugin"
echo "  Content/reload_rumble.verse"
echo "  Content/rr_arena.verse"
echo
echo "Next: open UEFN -> the project browser -> $NAME -> Open."
