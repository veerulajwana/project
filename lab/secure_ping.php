<?php

$target = $_POST['target'] ?? '';

if (!filter_var($target, FILTER_VALIDATE_IP)) {
    http_response_code(400);
    exit('Invalid IP address.');
}

$command = ['ping', '-c', '1', '-W', '2', $target];
$descriptors = [
    0 => ['pipe', 'r'],
    1 => ['pipe', 'w'],
    2 => ['pipe', 'w'],
];

$process = proc_open($command, $descriptors, $pipes);

if (!is_resource($process)) {
    http_response_code(500);
    exit('Unable to execute ping.');
}

fclose($pipes[0]);
$output = stream_get_contents($pipes[1]);
$errors = stream_get_contents($pipes[2]);
fclose($pipes[1]);
fclose($pipes[2]);
$status = proc_close($process);

if ($status !== 0) {
    http_response_code(500);
    exit('Ping failed.');
}

echo htmlspecialchars($output, ENT_QUOTES, 'UTF-8');

