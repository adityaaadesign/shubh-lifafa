#!/bin/sh
# The backend on this computer, for tests: nothing leaves it and nothing is kept. sh tests/backend.sh
export PATH="/c/Users/91842/.vscode/extensions/redhat.java-1.47.0-win32-x64/jre/21.0.8-win32-x86_64/bin:$PATH" FIREBASE_EMULATORS_PATH=D:/Apps/firebase-emulators XDG_CONFIG_HOME=D:/Apps/firebase-config
exec /d/Apps/firebase-tools/node_modules/.bin/firebase emulators:start --project demo-lifafa
