#!/data/data/com.termux/files/usr/bin/bash
# KOBLLUX · MOTOR LOCAL ∆³
KOB_HOME="$HOME/KOB--NODE"
Z="${*:-KOBLLUX ∆³ motor local}"
command -v python3 &>/dev/null || { echo "[ERRO] pkg install python"; exit 1; }
for P in "$KOB_HOME/codex-azure/kobllux_motor.py" "$KOB_HOME/infodose/kobllux_motor.py" "./kobllux_motor.py"; do
    [ -f "$P" ] && cd "$(dirname "$P")" && exec python3 kobllux_motor.py "$Z"
done
python3 - "$Z" << 'PY'
import sys,hashlib,json,datetime,os
Z=" ".join(sys.argv[1:]) or "KOBLLUX ∆³"
ts=datetime.datetime.utcnow().isoformat()+"Z"
sha=hashlib.sha256(Z.encode()).hexdigest()
print(f"ᛜᛇᛟ Kobllux 0x0F [1134Hz]\nZ: {Z}\nSHA256: {sha[:32]}…\n{ts}\nVERDADE × INTEGRAR ÷ Δ = ∞")
log=os.path.expanduser("~/KOB--NODE/logs/motor_local.jsonl")
os.makedirs(os.path.dirname(log),exist_ok=True)
open(log,"a").write(json.dumps({"ts":ts,"z":Z,"sha256":sha},ensure_ascii=False)+"\n")
PY
