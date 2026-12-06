Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = "Stop"
$root = "D:\hackaton app\mon-campus"
$pub = Join-Path $root "public"
New-Item -ItemType Directory -Force $pub | Out-Null

$cDark  = [System.Drawing.ColorTranslator]::FromHtml("#0B5541")
$cMid   = [System.Drawing.ColorTranslator]::FromHtml("#16795C")
$cLight = [System.Drawing.ColorTranslator]::FromHtml("#2AA37D")
$cWhite = [System.Drawing.Color]::White
$cAmber = [System.Drawing.ColorTranslator]::FromHtml("#F2A93B")
$cInk   = [System.Drawing.ColorTranslator]::FromHtml("#0F3D33")
$cMuted = [System.Drawing.ColorTranslator]::FromHtml("#6C837C")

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

function Draw-Mark($g, [float]$x, [float]$y, [float]$size, $color) {
  # Letter M drawn as a rounded stroke, with an amber dot.
  $penW = $size * 0.088
  $pen = New-Object System.Drawing.Pen($color, $penW)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $l = $x + $size * 0.325
  $r = $x + $size * 0.675
  $top = $y + $size * 0.345
  $bot = $y + $size * 0.655
  $midX = $x + $size * 0.5
  $midY = $y + $size * 0.555
  $pts = @(
    (New-Object System.Drawing.PointF($l, $bot)),
    (New-Object System.Drawing.PointF($l, $top)),
    (New-Object System.Drawing.PointF($midX, $midY)),
    (New-Object System.Drawing.PointF($r, $top)),
    (New-Object System.Drawing.PointF($r, $bot))
  )
  $g.DrawLines($pen, $pts)
  $pen.Dispose()
  $g.FillEllipse((New-Object System.Drawing.SolidBrush($cAmber)), ($x + $size * 0.69), ($y + $size * 0.655), ($size * 0.105), ($size * 0.105))
}

function New-LogoPng([string]$path, [int]$size) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)
  $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
  $radius = $size * 0.24
  $p = New-RoundedPath 0 0 $size $size $radius
  $br = New-GradientBrush $rect 135
  $g.FillPath($br, $p)
  $br.Dispose(); $p.Dispose()
  # Soft highlight
  $hl = New-Object System.Drawing.Drawing2D.GraphicsPath
  $hl.AddEllipse(($size * 0.12), (-$size * 0.32), ($size * 0.8), ($size * 0.8))
  $pgb = New-Object System.Drawing.Drawing2D.PathGradientBrush($hl)
  $pgb.CenterColor = [System.Drawing.Color]::FromArgb(26, 255, 255, 255)
  $pgb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 255, 255, 255))
  $g.FillPath($pgb, $hl)
  $pgb.Dispose(); $hl.Dispose()

  Draw-Mark $g 0 0 $size $cWhite
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

function New-WordmarkPng([string]$path, [int]$w, [int]$h, [bool]$dark) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)

  $icon = [Math]::Min($h * 0.74, $w * 0.26)
  $ix = $h * 0.10
  $iy = ($h - $icon) / 2
  $rect = New-Object System.Drawing.RectangleF($ix, $iy, $icon, $icon)
  $p = New-RoundedPath $ix $iy $icon $icon ($icon * 0.24)
  $br = New-GradientBrush $rect 135
  $g.FillPath($br, $p)
  $br.Dispose(); $p.Dispose()
  Draw-Mark $g $ix $iy $icon $cWhite

  $titleColor = if ($dark) { $cWhite } else { $cInk }
  $subColor   = if ($dark) { [System.Drawing.Color]::FromArgb(220, 159, 216, 199) } else { $cMuted }
  $tx = $ix + $icon + ($h * 0.09)

  $titleFont = New-Object System.Drawing.Font((New-Object System.Drawing.FontFamily("Segoe UI")), ($h * 0.30), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString("Mon Campus", $titleFont, (New-Object System.Drawing.SolidBrush($titleColor)), (New-Object System.Drawing.PointF($tx, ($h * 0.205))))
  $titleFont.Dispose()

  $subFont = New-Object System.Drawing.Font((New-Object System.Drawing.FontFamily("Segoe UI")), ($h * 0.088), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString("F S T   S I D I   B O U Z I D", $subFont, (New-Object System.Drawing.SolidBrush($subColor)), (New-Object System.Drawing.PointF(($tx + 2), ($h * 0.585))))
  $subFont.Dispose()

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

New-LogoPng (Join-Path $pub "logo.png") 1024
New-LogoPng (Join-Path $pub "logo-512.png") 512
New-WordmarkPng (Join-Path $pub "logo-wordmark.png") 1600 480 $false
New-WordmarkPng (Join-Path $pub "logo-wordmark-dark.png") 1600 480 $true

# Downloadable copies at the project root
Copy-Item (Join-Path $pub "logo.png") "D:\hackaton app\MonCampus-logo.png" -Force
Copy-Item (Join-Path $pub "logo-wordmark.png") "D:\hackaton app\MonCampus-logo-wordmark.png" -Force

Write-Host "Logo files generated."
