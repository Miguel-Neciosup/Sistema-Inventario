<?php

class JwtHandler {
    private static $secret = 'inventario_super_secret_key_2026';

    public static function encode($payload) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $header = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));

        $payload = json_encode($payload);
        $payload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));

        $signature = hash_hmac('sha256', $header . "." . $payload, self::$secret, true);
        $signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        return $header . "." . $payload . "." . $signature;
    }

    public static function decode($token) {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;

        $header = $parts[0];
        $payload = $parts[1];
        $signature_provided = $parts[2];

        $signature_expected = hash_hmac('sha256', $header . "." . $payload, self::$secret, true);
        $signature_expected = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature_expected));

        if (hash_equals($signature_expected, $signature_provided)) {
            $payload_decoded = base64_decode(str_replace(['-', '_'], ['+', '/'], $payload));
            return json_decode($payload_decoded, true);
        }

        return null;
    }
}
