<?php
// Empfängt das Kontaktformular und schickt es per E-Mail weiter.
// Beide Adressen müssen als Postfach beim Hoster existieren.
$empfaenger = 'info@schlenker-events.de';
$absender   = 'info@schlenker-events.de';

$json = strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function antwort($ok, $code, $text) {
    global $json;
    http_response_code($code);
    header('X-Robots-Tag: noindex');
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'fehler' => $text]);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo '<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Anfrage</title><link rel="stylesheet" href="assets/style.css"><div class="innen recht"><h1>Anfrage</h1><p>' . $text . '</p><p><a href="./">Zur Startseite</a></p></div></html>';
    }
    exit;
}
function feld($name, $max) {
    $w = $_POST[$name] ?? '';
    return is_string($w) ? trim(substr($w, 0, $max)) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(false, 405, 'Bitte nutzen Sie das Formular auf der Startseite.');
if (feld('website2', 100) !== '') antwort(true, 200, 'Anfrage gesendet.'); // Spam-Falle

$dauer = feld('dauer', 10);
if ($dauer !== '' && (int)$dauer < 4) antwort(false, 429, 'Das ging sehr schnell. Bitte senden Sie die Anfrage noch einmal.'); // Spam-Bremse

$zeile = fn($s) => preg_replace('/[\r\n]+/', ' ', $s);
$name = $zeile(feld('name', 200));
$mail = filter_var(feld('email', 150), FILTER_VALIDATE_EMAIL);
$tel  = $zeile(feld('telefon', 50));
$wunsch = feld('anliegen', 60);
if (!in_array($wunsch, ['Neue Website', 'Bestehende Website verbessern'], true)) $wunsch = 'Kostenloser Kurzcheck';
$text = feld('nachricht', 8000);
if ($name === '' || !$mail || $text === '') antwort(false, 422, 'Bitte prüfen Sie Name, E-Mail-Adresse und Nachricht. Mindestens eine Angabe fehlt oder ist unvollständig.');

$inhalt = "Anliegen: $wunsch\nName: $name\nE-Mail: $mail\nTelefon: " . ($tel ?: 'keine Angabe') . "\n\n$text\n";
$kopf = [
    'From' => "Schlenker Events <$absender>",
    'Reply-To' => $mail,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];
$betreff = '=?UTF-8?B?' . base64_encode("Website-Anfrage: $wunsch") . '?=';
if (mail($empfaenger, $betreff, chunk_split(base64_encode($inhalt)), $kopf, "-f$absender")) antwort(true, 200, 'Anfrage gesendet. Ich antworte innerhalb einer Woche, wenn möglich früher.');
antwort(false, 500, "Die Anfrage wurde nicht gesendet. Bitte schreiben Sie an $empfaenger.");
