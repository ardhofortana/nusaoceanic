<?php
// Nusa Oceanic inquiry handler (runs on the cPanel hosting).
//
// Emails each inquiry to both partners (Ardho and Amries) and stores nothing else
// (brief: no submissions kept beyond the email). The only file it writes is a
// short-lived rate-limit counter keyed by a one-way hash of the visitor's IP
// and the current hour, outside public_html.
//
// Spam checks: same-site origin, honeypot field, time on page (set by the
// page's script), at most 5 inquiries per hour per connection.
//
// Answers JSON to the page's script (Accept: application/json); a plain form
// post without JavaScript is redirected to /inquiry-sent or /inquiry-failed.

declare(strict_types=1);

// Every inquiry goes to both partners. The site shows no email address, so
// error messages point buyers to WhatsApp instead.
const TO = 'ardho@nusaoceanic.com, amries@nusaoceanic.com';
const FALLBACK = 'message us on WhatsApp at +62 812 3140 800';
const FROM = 'no-reply@nusaoceanic.com';
const SITE = 'nusaoceanic.com';
const MAX_PER_HOUR = 5;
const MIN_MS_ON_PAGE = 3000;
const PRODUCTS = ['Loligo squid', 'Baby octopus', 'Snapper', 'Crab meat', 'Canned tuna', 'Other'];

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function finish(bool $ok, int $status, string $error = ''): void
{
    global $wantsJson;
    header('Cache-Control: no-store');
    if ($wantsJson) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    } else {
        header('Location: ' . ($ok ? '/inquiry-sent' : '/inquiry-failed'), true, 303);
    }
    exit;
}

function cut(string $v, int $max): string
{
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}

function field(string $key, int $max): string
{
    $v = $_POST[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    $v = trim(str_replace("\0", '', $v));
    return cut($v, $max);
}

function oneLine(string $v): string
{
    return trim(preg_replace('/[\r\n\t]+/', ' ', $v) ?? '');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    finish(false, 405, 'Method not allowed.');
}

// Same-site posts only (the Origin or Referer host must be this site)
$serverHost = strtolower((string) preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$from = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
if ($from !== '') {
    $host = strtolower((string) (parse_url($from, PHP_URL_HOST) ?: ''));
    $allowed = [SITE, 'www.' . SITE, $serverHost];
    if (!in_array($host, $allowed, true)) {
        finish(false, 403, 'This form only accepts inquiries sent from nusaoceanic.com.');
    }
}

// Honeypot filled, or sent faster than a person can type: answer as if sent, send nothing
if (field('_gotcha', 200) !== '') {
    finish(true, 200);
}
$msOnPage = (int) field('_e', 20);
if ($msOnPage > 0 && $msOnPage < MIN_MS_ON_PAGE) {
    finish(true, 200);
}

$name = oneLine(field('name', 200));
$company = oneLine(field('company', 200));
$country = oneLine(field('country', 100));
$email = oneLine(field('email', 254));
$phone = oneLine(field('phone', 60));
$spec = field('specification', 500);
$volume = oneLine(field('volume', 200));
$port = oneLine(field('port', 200));
$message = field('message', 5000);
$products = $_POST['products'] ?? [];
$products = is_array($products) ? array_values(array_intersect(PRODUCTS, array_map('strval', $products))) : [];

$missing = [];
if ($name === '') $missing[] = 'your name';
if ($company === '') $missing[] = 'company';
if ($country === '') $missing[] = 'country';
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $missing[] = 'a valid email';
if (!$products) $missing[] = 'at least one product';
if ($missing) {
    finish(false, 422, 'Please fill in ' . implode(', ', $missing) . '.');
}

// Rate limit: a counter per hashed IP and hour, outside public_html
$dir = dirname(__DIR__) . '/.nusaoceanic-forms';
if (is_dir($dir) || @mkdir($dir, 0700, true)) {
    foreach (glob($dir . '/*.cnt') ?: [] as $f) {
        if (filemtime($f) < time() - 7200) {
            @unlink($f);
        }
    }
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $file = $dir . '/' . hash('sha256', $ip . '|' . date('YmdH') . '|' . __FILE__) . '.cnt';
    $count = is_file($file) ? (int) file_get_contents($file) : 0;
    if ($count >= MAX_PER_HOUR) {
        finish(false, 429, 'Too many inquiries from this connection. Please try again later, or ' . FALLBACK . '.');
    }
    @file_put_contents($file, (string) ($count + 1), LOCK_EX);
}

$lines = [
    'New inquiry from the website nusaoceanic.com',
    '',
    'Name:               ' . $name,
    'Company:            ' . $company,
    'Country:            ' . $country,
    'Email:              ' . $email,
    'Phone or WhatsApp:  ' . ($phone !== '' ? $phone : '-'),
    'Products:           ' . implode(', ', $products),
    'Size and spec:      ' . ($spec !== '' ? $spec : '-'),
    'Monthly volume:     ' . ($volume !== '' ? $volume : '-'),
    'Destination port:   ' . ($port !== '' ? $port : '-'),
    '',
    'Message:',
    $message !== '' ? $message : '-',
    '',
    '--',
    'Sent ' . gmdate('Y-m-d H:i') . ' UTC to Ardho and Amries. Reply to answer the buyer directly; copy your partner so they know it is taken.',
];
$body = str_replace("\n", "\r\n", implode("\n", $lines));
$subject = 'Website inquiry: ' . $company . ' (' . $country . ')';
$headers = [
    'From: Nusa Oceanic website <' . FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$sent = @mail(TO, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers), '-f' . FROM);
if (!$sent) {
    finish(false, 500, 'We could not send your inquiry. Please try again, or ' . FALLBACK . '.');
}
finish(true, 200);
