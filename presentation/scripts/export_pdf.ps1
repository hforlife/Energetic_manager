$pptx = "C:\Users\soule\Documents\PHP\pgi-edm-frontend\presentation\PGI-EDM_Presentation.pptx"
$pdf  = "C:\Users\soule\Documents\PHP\pgi-edm-frontend\presentation\PGI-EDM_Presentation.pdf"
if (Test-Path $pdf) { Write-Host "exists"; exit 0 }
$powerpoint = New-Object -ComObject PowerPoint.Application
$powerpoint.Visible = [Microsoft.Office.Core.MsoTriState]::msoFalse
$presentation = $powerpoint.Presentations.Open($pptx, $true, $false, $false)
$presentation.SaveAs($pdf, 32)
$presentation.Close()
$powerpoint.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($presentation) | Out-Null
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($powerpoint) | Out-Null
Write-Host "done"
