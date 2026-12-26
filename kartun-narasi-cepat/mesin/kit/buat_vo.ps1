# Membuat voice-over dengan Gemini TTS, lalu menyimpannya ke vo\vo.js dan vo\vo.wav
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$dir = $PSScriptRoot; $base = 'https://generativelanguage.googleapis.com'; if ($env:GEMINI_BASE) { $base = $env:GEMINI_BASE }
$keyFile = Join-Path $dir 'kunci_terenkripsi.txt'; $setFile = Join-Path $dir 'pengaturan_suara.json'; $utf8 = New-Object Text.UTF8Encoding($false)
$models = 'gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'
$gaya = 'energetic Indonesian viral-story narrator, casual Jakarta accent, fast pace but every word clearly articulated, playful and upbeat at first, hushed and lonely when the phone dies, then warm and heartfelt, the final question is teasing and funny, short natural pause after every sentence'
$voices = @(
  @('Puck', 'pria, ceria'), @('Fenrir', 'pria, bersemangat'), @('Sadachbia', 'pria, lincah'), @('Charon', 'pria, informatif'), @('Zubenelgenubi', 'pria, santai'), @('Achird', 'pria, ramah'), @('Algenib', 'pria, serak'), @('Orus', 'pria, tegas'), @('Iapetus', 'pria, jernih'), @('Rasalgethi', 'pria, informatif'),
  @('Kore', 'wanita, tegas'), @('Zephyr', 'wanita, cerah'), @('Leda', 'wanita, muda'), @('Laomedeia', 'wanita, ceria'), @('Aoede', 'wanita, ringan'), @('Autonoe', 'wanita, cerah'), @('Sulafat', 'wanita, hangat'), @('Gacrux', 'wanita, dewasa'))
function Plain($s) { $p = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s); try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($p) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($p) } }
function ErrInfo($e) {
  $code = 0; $body = ''; try { $code = [int]$e.Exception.Response.StatusCode } catch {}
  if ($e.ErrorDetails) { $body = $e.ErrorDetails.Message } else { try { $r = New-Object IO.StreamReader($e.Exception.Response.GetResponseStream()); $body = $r.ReadToEnd() } catch {} }
  $msg = $body; try { $msg = ($body | ConvertFrom-Json).error.message } catch {}; if (-not $msg) { $msg = $e.Exception.Message }
  return @{ code = $code; msg = "$msg"; badkey = (($code -eq 401) -or ("$body" -match 'API_KEY_INVALID|API key not valid|API key expired')) }
}
Write-Host ''; Write-Host '=== PEMBUAT VO GEMINI ===' -ForegroundColor Yellow
# ---- 1. API key (disimpan terenkripsi, hanya bisa dibuka akun Windows ini) ----
$sec = $null
if (Test-Path $keyFile) { try { $sec = (Get-Content $keyFile -Raw).Trim() | ConvertTo-SecureString } catch { $sec = $null } }
if (-not $sec -and $env:GEMINI_API_KEY) { Write-Host 'Memakai GEMINI_API_KEY dari Windows.'; $sec = ConvertTo-SecureString $env:GEMINI_API_KEY -AsPlainText -Force }
if (-not $sec) { Write-Host 'Tempel API key Gemini (klik kanan untuk menempel), lalu tekan Enter. Tulisannya sengaja disembunyikan.'; $sec = Read-Host 'API key' -AsSecureString }
$key = (Plain $sec).Trim(); if ($key.Length -lt 10) { Write-Host 'API key kosong atau terlalu pendek.' -ForegroundColor Red; exit 1 }
# ---- 2. Pilih suara ----
$voice = ''; if (Test-Path $setFile) { try { $voice = (Get-Content $setFile -Raw | ConvertFrom-Json).voice } catch {} }
if ($voice) { $a = Read-Host "Pakai suara terakhir ($voice)? [Y/n]"; if ($a -match '^[nNtT]') { $voice = '' } }
if (-not $voice) {
  for ($i = 0; $i -lt $voices.Count; $i++) { Write-Host ('{0,3}. {1,-14} {2}' -f ($i + 1), $voices[$i][0], $voices[$i][1]) }
  $a = "$(Read-Host 'Ketik nomor suara [1]')".Trim(); $n = 1; if ($a -and -not ([int]::TryParse($a, [ref]$n) -and $n -ge 1 -and $n -le $voices.Count)) { Write-Host 'Nomor tidak dikenali.' -ForegroundColor Red; exit 1 }
  $voice = $voices[$n - 1][0]
}
# ---- 3. Buat suara (pindah model sendiri kalau satu model penuh atau tidak tersedia) ----
$lines = @([IO.File]::ReadAllLines((Join-Path $dir 'naskah.txt'), $utf8) | ForEach-Object { ($_ -replace '\s+', ' ').Trim() } | Where-Object { $_ }); $naskah = $lines -join ' '; $teks = $lines -join "`n"
$raw = $null; $last = $null
foreach ($m in $models) {
  if ($m -like 'gemini-3.1*') { $body = @{ contents = @(@{ role = 'user'; parts = @(@{ text = "Read the transcript aloud exactly as written. Style: $gaya.`n`nTranscript:`n$teks" }) }); generationConfig = @{ responseModalities = @('AUDIO'); speechConfig = @{ voiceConfig = @{ prebuiltVoiceConfig = @{ voiceName = $voice } } } } } }
  else { $body = @{ contents = @(@{ role = 'user'; parts = @(@{ text = $teks; speech_metadata = @{ style = $gaya } }) }); generationConfig = @{ responseModalities = @('AUDIO'); speechConfig = @{ voiceConfig = @{ voice = $voice } } } } }
  Write-Host "Membuat suara $voice dengan $m ... (biasanya kurang dari 1 menit)"; $json = $utf8.GetBytes(($body | ConvertTo-Json -Depth 10))
  try {
    $c = (Invoke-WebRequest -UseBasicParsing -Uri "$base/v1beta/models/${m}:generateContent" -Headers @{ 'x-goog-api-key' = $key } -Method Post -ContentType 'application/json; charset=utf-8' -Body $json -TimeoutSec 300).Content
    if ($c -is [byte[]]) { $c = $utf8.GetString($c) }
    # suara dipotong manual dari JSON: PowerShell bawaan Windows gagal membaca JSON di atas 2 MB
    $x = [regex]::Match($c, '"data"\s*:\s*"'); if (-not $x.Success) { $last = @{ code = 0; msg = 'Gemini menjawab tanpa suara.'; badkey = $false }; continue }
    $q = $x.Index + $x.Length; $raw = $c.Substring($q, $c.IndexOf('"', $q) - $q).Replace('\/', '/').Replace('\u003d', '='); $rate = 24000; $y = [regex]::Match($c, 'rate=(\d+)'); if ($y.Success) { $rate = [int]$y.Groups[1].Value }; break
  } catch { $last = ErrInfo $_; if ($last.badkey) { break }; Write-Host "  Tidak bisa ($($last.code)): $($last.msg)" -ForegroundColor DarkGray }
}
if (-not $raw) {
  Write-Host ''; Write-Host 'GAGAL membuat suara.' -ForegroundColor Red
  if ($last.badkey) { if (Test-Path $keyFile) { Remove-Item $keyFile }; Write-Host 'API key ditolak. Salin lagi dari aistudio.google.com/apikey, lalu jalankan ulang.'; if ($env:GEMINI_API_KEY) { Write-Host 'Key itu mungkin berasal dari variabel Windows GEMINI_API_KEY. Perbarui atau hapus variabel itu.' } }
  elseif ($last.code -eq 429) { Write-Host 'Batas pemakaian key-mu habis untuk sementara. Tunggu beberapa menit; kalau tetap gagal, coba lagi besok.' }
  elseif ($last.code -eq 0) { Write-Host 'Periksa internetmu, lalu coba lagi.' }
  Write-Host "Pesan: $($last.msg)" -ForegroundColor DarkGray; exit 1
}
# ---- 4. Simpan (WAV; PCM mentah diberi kepala WAV) ----
$b = [Convert]::FromBase64String($raw)
if (-not ($b.Length -gt 44 -and $b[0] -eq 82 -and $b[1] -eq 73 -and $b[2] -eq 70 -and $b[3] -eq 70)) {
  $ms = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter($ms); $e = [Text.Encoding]::ASCII
  $w.Write($e.GetBytes('RIFF')); $w.Write([int](36 + $b.Length)); $w.Write($e.GetBytes('WAVEfmt ')); $w.Write([int]16); $w.Write([int16]1); $w.Write([int16]1); $w.Write([int]$rate); $w.Write([int]($rate * 2)); $w.Write([int16]2); $w.Write([int16]16); $w.Write($e.GetBytes('data')); $w.Write([int]$b.Length); $w.Write($b); $w.Flush(); $b = $ms.ToArray()
}
$out = Join-Path $dir 'vo'; if (-not (Test-Path $out)) { [void](New-Item -ItemType Directory $out) }
[IO.File]::WriteAllBytes((Join-Path $out 'vo.wav'), $b)
[IO.File]::WriteAllText((Join-Path $out 'vo.js'), 'window.VO={"audio":"' + [Convert]::ToBase64String($b) + '","naskah":' + ($naskah | ConvertTo-Json) + '};', $utf8)
[IO.File]::WriteAllText($setFile, (@{ voice = $voice } | ConvertTo-Json), $utf8)
if (-not (Test-Path $keyFile)) { try { [IO.File]::WriteAllText($keyFile, ($sec | ConvertFrom-SecureString), $utf8) } catch {} }
Write-Host ''; Write-Host ('SELESAI. Panjang suara {0} detik. Membuka animasi ...' -f [math]::Round($b.Length / 2 / $rate)) -ForegroundColor Green
if (-not $env:GEMINI_BASE) { Start-Process (Join-Path $dir '2_ANIMASI.html') }
