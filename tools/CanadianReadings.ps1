# Collect only the text of the published passages. No cookies or API key.
[CmdletBinding()]
param(
  [string[]]$Date,
  [switch]$Preview,
  [string]$OutputDirectory,
  [string]$FixtureDirectory
)
$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest
$Root = Split-Path -Parent $PSScriptRoot
$Origin = 'https://readings.livingwithchrist.ca'
$Culture = [Globalization.CultureInfo]::InvariantCulture
$Titles = @{reading='First reading';psalm='Psalm';reading2='Second reading';gospel='Gospel'}
$RegexOptions = [Text.RegularExpressions.RegexOptions]'IgnoreCase,Singleline'
$Timeout = [TimeSpan]::FromSeconds(2)
$Utf8 = [Text.UTF8Encoding]::new($false)

function Get-TextRegion([string]$Html,[string]$Tag,[string]$Class) {
    $pattern = '<' + $Tag + '\b[^>]*\bclass\s*=\s*["''][^"'']*\b' + $Class + '\b[^"'']*["''][^>]*>(?<part>.*?)</' + $Tag + '\s*>'
    $m = [regex]::Matches($Html,$pattern,$RegexOptions,$Timeout)
    if ($m.Count -ne 1) { throw "Missing or ambiguous $Class" }
    return $m[0].Groups['part'].Value
}

function ConvertTo-ReadingText([string]$Html) {
    $s = [regex]::Replace($Html,'<(script|style|noscript|iframe|object|svg|form)\b[^>]*>.*?</\1\s*>','',$RegexOptions,$Timeout)
    $s = [regex]::Replace($s,'\s+',' ')
    $s = [regex]::Replace($s,'(?i)<br\b[^>]*>',[string][char]10)
    $s = [regex]::Replace($s,'(?i)</(?:p|li|div)\s*>',([string][char]10)*2)
    $s = [Net.WebUtility]::HtmlDecode([regex]::Replace($s,'<[^>]+>',''))
    $s = [regex]::Replace($s,'[^\S\n]+',' ')
    $s = [regex]::Replace($s,' *\n *',[string][char]10)
    return [regex]::Replace($s,'\n{3,}',([string][char]10)*2).Trim()
}

function Read-PassagePage([string]$Day,[string]$Kind) {
    $path = "/daily-texts/$Kind/$Day"
    if ($FixtureDirectory) {
        $html = [IO.File]::ReadAllText((Join-Path $FixtureDirectory "$Day-$Kind.html"),$Utf8)
    } else {
        $html = $null
        for ($attempt=1; $attempt -le 2; $attempt++) {
            try {
                $response = Invoke-WebRequest -UseBasicParsing -Uri ($Origin+$path) -TimeoutSec 15 -MaximumRedirection 0 -UserAgent 'Emmaus-Readings/1.0 (daily parish reading check)'
                if ([int]$response.StatusCode -ne 200) { throw "Unexpected HTTP status" }
                if ($response.RawContentLength -gt 2500000) { throw 'Response too large' }
                $html = $Utf8.GetString($response.RawContentStream.ToArray())
                break
            } catch {
                if ($attempt -eq 2) { throw }
                Start-Sleep -Seconds 2
            }
        }
    }
    $main = [regex]::Match($html,'<main\b[^>]*>(.*?)</main\s*>',$RegexOptions,$Timeout)
    if (!$main.Success) { throw 'No reading page' }
    $html = $main.Groups[1].Value
    $header = ConvertTo-ReadingText (Get-TextRegion $html 'h1' 'title-b')
    $header = $header -replace '(\bof [a-z]+), ','$1 ' -replace ' 0([1-9]), (\d{4})$',' $1, $2'
    if ($header -match '^There is no .+ for this date') { throw 'Text not yet published' }
    $dateValue = [datetime]::ParseExact($Day,'yyyy-MM-dd',$Culture)
    $suffix = ' of '+$dateValue.ToString('dddd MMMM d, yyyy',$Culture)
    if (-not $header.EndsWith($suffix,[StringComparison]::OrdinalIgnoreCase)) { throw "Incorrect date on $Kind page" }
    $ref = $header.Substring(0,$header.Length-$suffix.Length).Trim()
    $heading = ConvertTo-ReadingText (Get-TextRegion $html 'h2' 'title-g')
    if ($heading -ne $Titles[$Kind] -or !$ref -or $ref.Length -gt 249) { throw "Incorrect heading on $Kind page" }
    $side = Get-TextRegion $html 'div' 'texts-categories-side-bloc'
    $links = [regex]::Matches($side,'<a\b[^>]*\bhref\s*=\s*["'']([^"'']+)["'']',$RegexOptions,$Timeout)
    $kinds = @(foreach ($a in $links) {
        $href = [uri]::new([uri]$Origin,$a.Groups[1].Value)
        if ($href.GetLeftPart([UriPartial]::Authority) -ne $Origin -or $href.AbsolutePath -notmatch "^/daily-texts/(reading|psalm|reading2|gospel)/$Day$") { throw 'Unexpected related passage' }
        $Matches[1]
    })
    if (($kinds -join ',') -notin @('reading,psalm,gospel','reading,psalm,reading2,gospel') -or $Kind -notin $kinds) { throw 'Incomplete or alternate reading set' }
    $body = Get-TextRegion $html 'div' 'content-sizing-section'
    if ($body -match '<div\b') { throw 'Unexpected nested reading layout' }
    $text = ConvertTo-ReadingText $body
    if ($text.Length -lt 40 -or $text.Length -ge 70000 -or $text -match 'Please select another text|there is no .{1,30} for this date|no_text_content|404_message|read more$') { throw "Missing $Kind text" }
    return @{ kinds=$kinds; row=[ordered]@{kind=$Kind;ref=$ref;text=$text} }
}

function Read-CanadianDay([string]$Day) {
    $first = Read-PassagePage $Day 'reading'
    $rows = @($first.row)
    foreach ($kind in $first.kinds[1..($first.kinds.Count-1)]) {
        $page = Read-PassagePage $Day $kind
        if (($first.kinds -join ',') -ne ($page.kinds -join ',')) { throw 'The reading lists disagree' }
        $rows += $page.row
    }
    return [ordered]@{date=$Day;rows=$rows}
}

if (!$Date) {
    try {$zone=[TimeZoneInfo]::FindSystemTimeZoneById('America/Toronto')} catch {$zone=[TimeZoneInfo]::FindSystemTimeZoneById('Eastern Standard Time')}
    $now=[TimeZoneInfo]::ConvertTimeFromUtc([DateTime]::UtcNow,$zone).Date
    $Date=@(0,1,(7-[int]$now.DayOfWeek) | Sort-Object -Unique | ForEach-Object {$now.AddDays($_).ToString('yyyy-MM-dd',$Culture)})
}
if ($Preview) {
    $OutputDirectory = Join-Path ([IO.Path]::GetTempPath()) ('Emmaus-Preview-'+[guid]::NewGuid().ToString('N'))
}
if (!$OutputDirectory) { throw 'Choose -Preview or specify -OutputDirectory' }
$OutputDirectory = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputDirectory)
[void][IO.Directory]::CreateDirectory($OutputDirectory)
$days=[ordered]@{}
foreach ($day in $Date) {
    [void][datetime]::ParseExact($day,'yyyy-MM-dd',$Culture)
    try {
        $days[$day] = Read-CanadianDay $day
        Write-Host "$day - Living with Christ - $($days[$day].rows.Count) complete readings"
    } catch {
        Write-Warning "$day - $($_.Exception.Message) - Universalis fallback"
    }
}
# The static site loads this file as a script so local previews also work via file://.
$json = ConvertTo-Json -InputObject $days -Compress -Depth 8
$json = $json.Replace('<','\u003c').Replace('>','\u003e').Replace('&','\u0026').Replace([string][char]8232,'\u2028').Replace([string][char]8233,'\u2029')
[IO.File]::WriteAllText((Join-Path $OutputDirectory 'canadian-days.js'),('window.EMMAUS_CA = '+$json+';'),$Utf8)
if ($Preview) {
    foreach ($name in @('app.js','canada.js','index.html','lectio.js','lectio.css','style.css','manifest.webmanifest','icons')) {
        Copy-Item -LiteralPath (Join-Path $Root $name) -Destination $OutputDirectory -Recurse
    }
    $file = Join-Path $OutputDirectory 'index.html'
    Write-Host "Private preview folder: $OutputDirectory"
    Start-Process -FilePath $file
    if ($days.Count -eq 0) { Write-Warning 'No Canadian pages were available. Check the messages above.'; exit 2 }
}
