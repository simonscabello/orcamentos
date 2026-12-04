<?php

namespace App\Support;

use DateTimeInterface;

final class BrazilianFormat
{
    public static function formatPhone(?string $value): ?string
    {
        $digits = self::digits($value);

        return match (strlen($digits)) {
            11 => sprintf('(%s) %s-%s', substr($digits, 0, 2), substr($digits, 2, 5), substr($digits, 7, 4)),
            10 => sprintf('(%s) %s-%s', substr($digits, 0, 2), substr($digits, 2, 4), substr($digits, 6, 4)),
            default => $digits ?: null,
        };
    }

    public static function formatCpf(?string $value): ?string
    {
        $digits = self::digits($value);

        if (strlen($digits) !== 11) {
            return $digits ?: null;
        }

        return sprintf('%s.%s.%s-%s', substr($digits, 0, 3), substr($digits, 3, 3), substr($digits, 6, 3), substr($digits, 9, 2));
    }

    /** Aceita o CNPJ alfanumérico (letras nas 12 primeiras posições). */
    public static function formatCnpj(?string $value): ?string
    {
        $chars = self::documentChars($value);

        if (strlen($chars) !== 14) {
            return $chars ?: null;
        }

        return sprintf('%s.%s.%s/%s-%s', substr($chars, 0, 2), substr($chars, 2, 3), substr($chars, 5, 3), substr($chars, 8, 4), substr($chars, 12, 2));
    }

    public static function formatDocument(?string $value): ?string
    {
        return match (self::documentLabel($value)) {
            'CPF' => self::formatCpf($value),
            'CNPJ' => self::formatCnpj($value),
            default => self::documentChars($value) ?: null,
        };
    }

    public static function documentLabel(?string $value): ?string
    {
        $chars = self::documentChars($value);

        return match (true) {
            strlen($chars) === 11 && ctype_digit($chars) => 'CPF',
            strlen($chars) === 14 => 'CNPJ',
            default => null,
        };
    }

    public static function formatCurrency(int $cents): string
    {
        $negative = $cents < 0;
        $absolute = abs($cents);
        $whole = intdiv($absolute, 100);
        $fraction = $absolute % 100;

        return sprintf('%sR$ %s,%02d', $negative ? '-' : '', number_format($whole, 0, ',', '.'), $fraction);
    }

    public static function formatDate(?DateTimeInterface $date): ?string
    {
        return $date?->format('d/m/Y');
    }

    private static function documentChars(?string $value): string
    {
        return strtoupper(preg_replace('/[^0-9A-Za-z]+/', '', $value ?? '') ?? '');
    }

    private static function digits(?string $value): string
    {
        return preg_replace('/\D+/', '', $value ?? '') ?? '';
    }
}
