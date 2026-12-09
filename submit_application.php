<?php
header('Content-Type: application/json; charset=utf-8');

function reply(int $code, array $data): void {
    http_response_code($code);
    exit(json_encode($data, JSON_UNESCAPED_UNICODE));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, ['ok' => false, 'error' => "Faqat POST so'rovi qabul qilinadi."]);
}

$in = $_POST ?: (json_decode((string)file_get_contents('php://input'), true) ?: []);
$name = trim((string)($in['fullName'] ?? ''));
$phone = trim((string)($in['phone'] ?? ''));
$prog = trim((string)($in['program'] ?? ''));

$programs = [
    'software' => "Dasturiy Ta'minot Muhandisligi",
    'cyber' => 'Kiberxavfsizlik',
    'biznes' => 'Xalqaro Biznes va Moliya',
    'marketing' => 'Raqamli Marketing',
    'muhandislik' => 'Elektr Muhandisligi va Avtomatlashtirish',
    'robototexnika' => 'Robototexnika va Mechatronika',
];

$len = function_exists('mb_strlen') ? mb_strlen($name, 'UTF-8') : strlen($name);
if ($len < 3 || $len > 120) {
    reply(422, ['ok' => false, 'error' => "Iltimos, to'liq ism va familiyangizni kiriting."]);
}
$d = strlen(preg_replace('/\D+/', '', $phone) ?? '');
if ($d < 9 || $d > 13) {
    reply(422, ['ok' => false, 'error' => "Iltimos, to'g'ri telefon raqamini kiriting."]);
}
if (!isset($programs[$prog])) {
    reply(422, ['ok' => false, 'error' => "Iltimos, ta'lim yo'nalishini tanlang."]);
}

$dir = __DIR__ . '/data';
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    reply(500, ['ok' => false, 'error' => "Ma'lumotlar papkasini yaratib bo'lmadi."]);
}

$file = "$dir/applications.json";
$list = is_file($file) ? (json_decode((string)file_get_contents($file), true) ?: []) : [];
$id = 'KUAF-2026-' . random_int(1000, 9999);
$list[] = [
    'id' => $id,
    'fullName' => $name,
    'phone' => $phone,
    'program' => $prog,
    'programName' => $programs[$prog],
    'createdAt' => date('c'),
];

if (file_put_contents($file, json_encode($list, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX) === false) {
    reply(500, ['ok' => false, 'error' => "Arizani saqlashda xatolik yuz berdi."]);
}

reply(200, ['ok' => true, 'id' => $id, 'programName' => $programs[$prog], 'message' => 'Arizangiz qabul qilindi!']);
