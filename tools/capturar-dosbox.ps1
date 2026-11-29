# tools/capturar-dosbox.ps1 — graba el audio del HARMFUL original en DOSBox.
# Usa la captura WAV integrada (CTRL-F6) y conduce el juego con SendKeys:
# menú (trampa) -> JUGAR -> disparos -> ESC (risa).
# El WAV queda en capture/dosbox_XXX.wav (cwd de DOSBox = C:\disketes\harmful).
$ErrorActionPreference = 'Stop'

$dosbox = 'C:\Program Files (x86)\DOSBox-0.74-3\DOSBox.exe'
$conf   = 'C:\disketes\harmful\tools\dosbox-run-capture.conf'

Get-Process dosbox -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 500

Start-Process -FilePath $dosbox -ArgumentList '-noconsole', '-conf', $conf -WorkingDirectory 'C:\disketes\harmful'

$ws = New-Object -ComObject WScript.Shell

function Tecla([string]$tecla, [int]$ms = 300) {
  [void]$ws.AppActivate('DOSBox')
  Start-Sleep -Milliseconds 250
  $ws.SendKeys($tecla)
  Start-Sleep -Milliseconds $ms
}

Start-Sleep -Seconds 4
Tecla '^{F6}' 200    # empezar captura WAV antes de que suene nada

# go32 + carga + delay(2000) + créditos ~3,7 s -> menú a los ~15-20 s (trampa).
# ENTER repetido: si el primero cae durante los créditos se ignora sin daño.
Start-Sleep -Seconds 16
Tecla '{ENTER}' 300
Start-Sleep -Seconds 2
Tecla '{ENTER}' 300
Start-Sleep -Seconds 2
Tecla '{ENTER}' 300

# start.dac + poneabc (una tecla acelera el texto) + INTRO 3 s
Start-Sleep -Seconds 4
Tecla ' ' 1000
Start-Sleep -Seconds 7

# 5 disparos (espacio)
1..5 | ForEach-Object { Tecla ' ' 500; Start-Sleep -Milliseconds 500 }

# ESC -> fin de nivel -> risa (~2,8 s)
Start-Sleep -Seconds 2
Tecla '{ESC}' 300
Start-Sleep -Seconds 5

# parar la captura y cerrar DOSBox
Tecla '^{F6}' 200
Start-Sleep -Seconds 2
Get-Process dosbox -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host 'Captura lista: capture/dosbox_XXX.wav (mira la fecha de modificación)'
