$i = Get-Content server\index.js -Raw
$d = Get-Content server\db.js -Raw
$v = Get-Content vercel.json -Raw

$checks = @(
  @("rateLimit.js file exists",        (Test-Path server\rateLimit.js)),
  @("index: imports rateLimit",        $i -match 'from "\./rateLimit\.js"'),
  @("index: old Map removed",          -not ($i -match 'rateBuckets')),
  @("index: setInterval removed",      -not ($i -match 'setInterval')),
  @("index: SESSION_SECRET fail-fast", $i -match 'FATAL: SESSION_SECRET'),
  @("index: role-based admin",         $i -match "role !== 'admin'"),
  @("index: username-admin removed",   -not ($i -match 'uname !== "elghashim"')),
  @("index: promote endpoint removed", -not ($i -match 'admin/promote')),
  @("index: quizChallenge",            $i -match 'quizChallenge'),
  @("index: optionOrders",             $i -match 'optionOrders'),
  @("index: examChallenge",            $i -match 'examChallenge'),
  @("index: practiceOrder",            $i -match 'practiceOrder'),
  @("index: practice/check exists",    $i -match 'practice/check'),
  @("db: RESERVED_USERNAMES",          $d -match 'RESERVED_USERNAMES'),
  @("db: AuthError class",             $d -match 'class AuthError'),
  @("db: DUMMY_HASH",                  $d -match 'DUMMY_HASH'),
  @("db: promoteToAdmin removed",      -not ($d -match 'promoteToAdmin')),
  @("db: rate_limits table",           $d -match 'rate_limits'),
  @("vercel: X-XSS-Protection = 0",    $v -match '"X-XSS-Protection",\s*"value":\s*"0"'),
  @("vercel: script-src clean",        -not ($v -match "script-src 'self' 'unsafe-inline'"))
)

foreach ($c in $checks) { 
    "{0,-38} {1}" -f $c[0], $(if ($c[1]) { "PASS" } else { "FAIL" }) 
}