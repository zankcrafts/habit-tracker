Add-Type -AssemblyName System.Drawing

$width = 1200
$height = 630
$bmp = New-Object System.Drawing.Bitmap($width, $height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Background gradient: teal (#0f766e) -> emerald (#0d9488) -> violet (#6d28d9)
$rect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $rect,
  [System.Drawing.Color]::FromArgb(255, 13, 148, 136),
  [System.Drawing.Color]::FromArgb(255, 109, 40, 217),
  35
)
$g.FillRectangle($bgBrush, $rect)

# Subtle decorative glow circles
$glowBrush1 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(32, 255, 255, 255))
$g.FillEllipse($glowBrush1, -120, -140, 480, 480)
$g.FillEllipse($glowBrush1, 880, 320, 460, 460)

# Helper for rounded rectangle path
function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

# Main white card
$cardPath = New-RoundedRectPath 64 56 1072 518 36
$shadowPath = New-RoundedRectPath 64 68 1072 518 36
$shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(45, 0, 0, 0))
$g.FillPath($shadowBrush, $shadowPath)
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$g.FillPath($whiteBrush, $cardPath)

# Left side: Icon badge
$iconPath = New-RoundedRectPath 116 116 86 86 22
$iconRect = New-Object System.Drawing.Rectangle(116, 116, 86, 86)
$iconBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $iconRect,
  [System.Drawing.Color]::FromArgb(255, 13, 148, 136),
  [System.Drawing.Color]::FromArgb(255, 16, 185, 129),
  45
)
$g.FillPath($iconBrush, $iconPath)

$ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 255, 255, 255), 5)
$g.DrawEllipse($ringPen, 131, 131, 56, 56)

$checkPen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 9)
$checkPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$checkPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$checkPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$pts = @(
  (New-Object System.Drawing.PointF(143, 161)),
  (New-Object System.Drawing.PointF(155, 173)),
  (New-Object System.Drawing.PointF(176, 148))
)
$g.DrawLines($checkPen, $pts)

# Brand label next to icon
$brandFont = New-Object System.Drawing.Font('Segoe UI', 26, [System.Drawing.FontStyle]::Bold)
$tealBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 13, 148, 136))
$g.DrawString('HabitKu', $brandFont, $tealBrush, 222, 132)

# Main Headline
$titleFont = New-Object System.Drawing.Font('Segoe UI', 48, [System.Drawing.FontStyle]::Bold)
$darkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
$g.DrawString("Habit Tracker`nProduktif - 1 Tahun", $titleFont, $darkBrush, 114, 232)

# Subtitle
$subFont = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Regular)
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 71, 85, 105))
$g.DrawString('Catat kebiasaan harian cukup 1 tap. Grafik otomatis,', $subFont, $mutedBrush, 116, 405)
$g.DrawString('bisa dipakai 100% tanpa internet di HP kamu.', $subFont, $mutedBrush, 116, 437)

# Feature pills
$pillLabels = @('Gratis', 'Tanpa Login', '100% Offline')
$px = 116
$pillFont = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
$pillBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 204, 251, 241))
$pillFg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 118, 110))
foreach ($lbl in $pillLabels) {
  $sz = $g.MeasureString($lbl, $pillFont)
  $pw = [float]$sz.Width + 34
  $pp = New-RoundedRectPath $px 490 $pw 40 20
  $g.FillPath($pillBg, $pp)
  $g.DrawString($lbl, $pillFont, $pillFg, ($px + 17), 498)
  $px += $pw + 12
}

# Right side visual card: Progress Ring
$rightPath = New-RoundedRectPath 820 120 264 388 28
$rightBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 248, 250, 252))
$rightBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 226, 232, 240), 2)
$g.FillPath($rightBg, $rightPath)
$g.DrawPath($rightBorder, $rightPath)

# Track ring
$trackPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 226, 232, 240), 18)
$g.DrawEllipse($trackPen, 868, 168, 168, 168)

# Active arc (85%)
$arcPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 13, 148, 136), 18)
$arcPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$arcPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$g.DrawArc($arcPen, 868, 168, 168, 168, -90, 306)

$pctFont = New-Object System.Drawing.Font('Segoe UI', 36, [System.Drawing.FontStyle]::Bold)
$pctText = '85%'
$pctSz = $g.MeasureString($pctText, $pctFont)
$g.DrawString($pctText, $pctFont, $darkBrush, (952 - $pctSz.Width / 2), 220)

$miniFont = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
$miniLbl = '10/12 selesai'
$miniSz = $g.MeasureString($miniLbl, $miniFont)
$g.DrawString($miniLbl, $miniFont, $mutedBrush, (952 - $miniSz.Width / 2), 278)

# Mini bars below ring
$barColors = @(
  [System.Drawing.Color]::FromArgb(255, 13, 148, 136),
  [System.Drawing.Color]::FromArgb(255, 16, 185, 129),
  [System.Drawing.Color]::FromArgb(255, 124, 58, 237),
  [System.Drawing.Color]::FromArgb(255, 245, 158, 11)
)
$barHeights = @(52, 76, 64, 88)
for ($i = 0; $i -lt 4; $i++) {
  $bx = 872 + $i * 44
  $bh = $barHeights[$i]
  $by = 468 - $bh
  $bp = New-RoundedRectPath $bx $by 28 $bh 8
  $bb = New-Object System.Drawing.SolidBrush($barColors[$i])
  $g.FillPath($bb, $bp)
}

$outPath = 'C:\Users\ASUS VIVOBOOK\.gemini\antigravity\scratch\habit-tracker-produktif\public\icons\og-preview.png'
$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

$g.Dispose()
$bmp.Dispose()
Write-Output "Saved $outPath"
