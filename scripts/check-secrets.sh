#!/bin/sh
# Fails if anything that looks like a real key is staged, committed, or in dist/.
# Usage: sh scripts/check-secrets.sh
PAT='sk-[A-Za-z0-9_-]{20,}|sk_[A-Za-z0-9]{30,}|sk-ant-[A-Za-z0-9_-]{10,}|xi-api-key:\s*[A-Za-z0-9]{20,}'
fail=0
git diff --cached | grep -E "$PAT" && { echo "secret-like string staged"; fail=1; }
git log -p --all | grep -E "$PAT" && { echo "secret-like string in history"; fail=1; }
[ -d dist ] && grep -rE "$PAT" dist && { echo "secret-like string in dist/"; fail=1; }
git ls-files | grep -E '(^|/)\.env($|\.local)' && { echo ".env file tracked"; fail=1; }
[ $fail = 0 ] && echo "secrets: clean"
exit $fail
