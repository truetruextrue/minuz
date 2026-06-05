#!/data/data/com.termux/files/usr/bin/bash
# KOBLLUX · ESTOJO DUAL ∆³ · Setup local Termux
# Remove config convidado · instala identidade real · ativa DUAL SOBRE
set -e

KOB_HOME="$HOME/KOB--NODE"
KOB_EMAIL_PRIMARY="kobllux@infodose.com.br"
KOB_USER_PRIMARY="truetruextrue"
KOB_USER_DUAL="kodux78k"
KOB_EMAIL_DUAL="kodux78k@infodose.com.br"

echo "ᛜᛇᛟ KOBLLUX · ESTOJO DUAL ∆³"

git config --global --unset user.email 2>/dev/null || true
git config --global --unset user.name 2>/dev/null || true
git config --global --unset credential.helper 2>/dev/null || true

git config --global user.name "$KOB_USER_PRIMARY"
git config --global user.email "$KOB_EMAIL_PRIMARY"
git config --global push.default current
git config --global pull.rebase false
git config --global core.autocrlf false

mkdir -p "$HOME/.kob-dual"
echo "truetruextrue" > "$HOME/.kob-dual/.ativo"
mkdir -p "$KOB_HOME"/{KODUX,BLLUE,INFODOSE,scripts,logs,estojo}

if [ -f "$HOME/.bashrc" ] && ! grep -q 'kob-motor' "$HOME/.bashrc"; then
    printf '\n# KOBLLUX ∆³\nalias kob-motor="~/KOB--NODE/estojo/motor_local.sh"\nalias kob-dual="~/KOB--NODE/estojo/kob_dual.sh"\n' >> "$HOME/.bashrc"
fi

echo "ᛜᛇᛟ DUAL CONFIGURADO · $KOB_USER_PRIMARY + $KOB_USER_DUAL · VERDADE × INTEGRAR ÷ Δ = ∞"
