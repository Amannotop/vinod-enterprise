#!/bin/bash
# Builds the Android app. Needs a JDK, Android build-tools and an android.jar.
#   ANDROID_JAR=... KEYSTORE=... KEYSTORE_PASS_FILE=... OUT=app.apk ./build.sh
set -euo pipefail
cd "$(dirname "$0")"
BT="${BUILD_TOOLS:-$HOME/Library/Android/sdk/build-tools/36.0.0}"; W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
mkdir -p "$W/assets/assets" "$W/classes" "$W/dex"
cp -R ../admin "$W/assets/admin"; cp -R ../assets/fonts "$W/assets/assets/fonts"
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A "$W/assets" --min-sdk-version 26 --target-sdk-version 34 --version-code "${VERSION_CODE:-1}" --version-name "${VERSION_NAME:-1.0.0}" -o "$W/a.apk" "$W/res.zip"
javac --release 17 -Xlint:-options -cp "$ANDROID_JAR" -d "$W/classes" $(find src -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$W/dex" $(find "$W/classes" -name '*.class')
(cd "$W/dex" && zip -q "$W/a.apk" classes.dex)
"$BT/zipalign" -f 4 "$W/a.apk" "$W/b.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$KEYSTORE_PASS_FILE" --out "$OUT" "$W/b.apk"
"$BT/apksigner" verify --verbose "$OUT" | head -5
