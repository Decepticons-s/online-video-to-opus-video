# Sourced by the scripts here. Set D (this folder) first. S: work folder for logs, contact sheets and previews (runs/ is not in git).
export R=$(cd "$D/../.." && pwd)
export S=${S:-$R/runs/_work}; mkdir -p "$S"
export PATH=$HOME/.local/opt/node22/bin:$HOME/.local/bin:$PATH
export LIB=${LIB:-$R/lemo-opuscar} LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
export PY=$LIB/.venv/bin/python
