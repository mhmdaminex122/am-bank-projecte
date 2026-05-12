<?php

/**
 * Ensure MySQL database exists (no mysql CLI required).
 * Reads DB_* from .env in project root.
 * Usage: php database/create_bank_db.php
 */

$root = dirname(__DIR__);
$envPath = $root . DIRECTORY_SEPARATOR . '.env';
if (! is_readable($envPath)) {
    fwrite(STDERR, "Cannot read .env at {$envPath}\n");
    exit(1);
}

$vars = [];
foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
    $line = trim($line);
    if ($line === '' || str_starts_with($line, '#')) {
        continue;
    }
    if (! str_contains($line, '=')) {
        continue;
    }
    [$k, $v] = explode('=', $line, 2);
    $k = trim($k);
    $v = trim($v);
    if ($v !== '' && ($v[0] === '"' || $v[0] === "'")) {
        $v = trim($v, "\"'");
    }
    $vars[$k] = $v;
}

$host = $vars['DB_HOST'] ?? '127.0.0.1';
$port = $vars['DB_PORT'] ?? '3306';
$user = $vars['DB_USERNAME'] ?? 'root';
$pass = $vars['DB_PASSWORD'] ?? '';
$name = $vars['DB_DATABASE'] ?? 'bank_db';
if (! preg_match('/^[a-zA-Z0-9_]+$/', $name)) {
    fwrite(STDERR, "Invalid DB_DATABASE name.\n");
    exit(1);
}

$dsn = "mysql:host={$host};port={$port}";
$pdo = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec("CREATE DATABASE IF NOT EXISTS `{$name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
echo "Database ready: {$name}\n";
