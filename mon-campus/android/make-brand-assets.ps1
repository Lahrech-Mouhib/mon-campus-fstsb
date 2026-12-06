Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = "Stop"
$root = "D:\hackaton app\mon-campus\android"
$stage = Join-Path $root "brand-staging"
New-Item -ItemType Directory -Force $stage | Out-Null

$cDark  = [System.Drawing.ColorTranslator]::FromHtml("#0B5541")
$cMid   = [System.Drawing.ColorTranslator]::FromHtml("#16795C")
$cLight = [System.Drawing.ColorTranslator]::FromHtml("#2AA37D")
$cWhite = [System.Drawing.Color]::White
$cAmber = [System.Drawing.ColorTranslator]::FromHtml("#F2A93B")

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc(($x + $w - $d), $y, $d, $d, 270, 90)
  $p.AddArc(($x + $w - $d), ($y + $h - $d), $d, $d, 0, 90)
  $p.AddArc($x, ($y + $h - $d), $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function New-GradientBrush($rect, $angle) {
  $b = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $cLight, $cDark, $angle)
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend
  $blend.Colors = @($cLight, $cMid, $cDark)
  $blend.Positions = @(0.0, 0.55, 1.0)
  $b.InterpolationColors = $blend
  return $b
}

function Draw-Monogram($g, [float]$cx, [float]$cy, [float]$em, $color) {
  $family = New-Object System.Drawing.FontFamily("Segoe UI")
  $style = [System.Drawing.FontStyle]::Bold
  $font = New-Object System.Drawing.Font($family, $em, $style, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $g.DrawString("M", $font, (New-Object System.Drawing.SolidBrush($color)), (New-Object System.Drawing.PointF($cx, $cy)), $fmt)
  $font.Dispose()
  $family.Dispose()
}

function New-Icon([string]$path, [int]$size, [bool]$round) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)
  $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
  if ($round) {
    $br = New-GradientBrush $rect 135
    $g.FillEllipse($br, $rect)
    $br.Dispose()
  } else {
    $radius = $size * 0.24
    $p = New-RoundedPath 0 0 $size $size $radius
    $br = New-GradientBrush $rect 135
    $g.FillPath($br, $p)
    $br.Dispose()
    $p.Dispose()
  }
  $g.FillEllipse((New-Object System.Drawing.SolidBrush($cAmber)), ($size * 0.665), ($size * 0.615), ($size * 0.10), ($size * 0.10))
  Draw-Monogram $g ($size * 0.5) ($size * 0.49) ($size * 0.54) $cWhite
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

function New-Foreground([string]$path, [int]$size) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush($cAmber)), ($size * 0.585), ($size * 0.545), ($size * 0.075), ($size * 0.075))
  Draw-Monogram $g ($size * 0.5) ($size * 0.5) ($size * 0.40) $cWhite
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

function New-Splash([string]$path, [int]$w, [int]$h) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $rect = New-Object System.Drawing.RectangleF(0, 0, $w, $h)
  $br = New-GradientBrush $rect 90
  $g.FillRectangle($br, $rect)
  $br.Dispose()

  # Soft radial glow
  $glow = New-Object System.Drawing.Drawing2D.GraphicsPath
  $glow.AddEllipse(($w * 0.15), (-$h * 0.35), ($w * 0.9), ($w * 0.9))
  $pgb = New-Object System.Drawing.Drawing2D.PathGradientBrush($glow)
  $pgb.CenterColor = [System.Drawing.Color]::FromArgb(38, 255, 255, 255)
  $pgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 255, 255, 255))
  $g.FillPath($pgb, $glow)
  $pgb.Dispose(); $glow.Dispose()

  $m = [Math]::Min($w, $h)
  $card = $m * 0.255
  $x = ($w - $card) / 2
  $y = ($h / 2) - ($card * 0.78)
  $p = New-RoundedPath $x $y $card $card ($card * 0.28)
  $g.FillPath((New-Object System.Drawing.SolidBrush($cWhite)), $p)
  $p.Dispose()
  # Green monogram inside white card
  Draw-Monogram $g ($x + $card / 2) ($y + $card * 0.485) ($card * 0.56) $cMid
  $g.FillEllipse((New-Object System.Drawing.SolidBrush($cAmber)), ($x + $card * 0.655), ($y + $card * 0.615), ($card * 0.105), ($card * 0.105))

  $titleFontSize = [Math]::Max(18, $m * 0.052)
  $tf = New-Object System.Drawing.Font((New-Object System.Drawing.FontFamily("Segoe UI")), $titleFontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $g.DrawString("Mon Campus", $tf, (New-Object System.Drawing.SolidBrush($cWhite)), (New-Object System.Drawing.PointF(($w / 2), ($y + $card + $m * 0.055))), $fmt)
  $tf.Dispose()

  $subFontSize = [Math]::Max(11, $m * 0.026)
  $sf = New-Object System.Drawing.Font((New-Object System.Drawing.FontFamily("Segoe UI")), $subFontSize, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $subColor = [System.Drawing.Color]::FromArgb(205, 255, 255, 255)
  $g.DrawString("FST SIDI BOUZID  -  UNIVERSITE DE KAIROUAN", $sf, (New-Object System.Drawing.SolidBrush($subColor)), (New-Object System.Drawing.PointF(($w / 2), ($y + $card + $m * 0.115))), $fmt)
  $sf.Dispose()

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

$icons = @(
  @{ d = "mipmap-mdpi";    s = 48;  fg = 108 },
  @{ d = "mipmap-hdpi";    s = 72;  fg = 162 },
  @{ d = "mipmap-xhdpi";   s = 96;  fg = 216 },
  @{ d = "mipmap-xxhdpi";  s = 144; fg = 324 },
  @{ d = "mipmap-xxxhdpi"; s = 192; fg = 432 }
)
foreach ($i in $icons) {
  $dir = Join-Path $stage $i.d
  New-Item -ItemType Directory -Force $dir | Out-Null
  New-Icon (Join-Path $dir "ic_launcher.png") $i.s $false
  New-Icon (Join-Path $dir "ic_launcher_round.png") $i.s $true
  New-Foreground (Join-Path $dir "ic_launcher_foreground.png") $i.fg
}

$splashes = @(
  @{ d = "drawable"; w = 480; h = 320 },
  @{ d = "drawable-land-mdpi"; w = 480; h = 320 },
  @{ d = "drawable-land-hdpi"; w = 800; h = 480 },
  @{ d = "drawable-land-xhdpi"; w = 1280; h = 720 },
  @{ d = "drawable-land-xxhdpi"; w = 1600; h = 960 },
  @{ d = "drawable-land-xxxhdpi"; w = 1920; h = 1280 },
  @{ d = "drawable-port-mdpi"; w = 320; h = 480 },
  @{ d = "drawable-port-hdpi"; w = 480; h = 800 },
  @{ d = "drawable-port-xhdpi"; w = 720; h = 1280 },
  @{ d = "drawable-port-xxhdpi"; w = 960; h = 1600 },
  @{ d = "drawable-port-xxxhdpi"; w = 1280; h = 1920 }
)
foreach ($s in $splashes) {
  $dir = Join-Path $stage $s.d
  New-Item -ItemType Directory -Force $dir | Out-Null
  New-Splash (Join-Path $dir "splash.png") $s.w $s.h
}

Write-Host "Brand assets generated in $stage"
