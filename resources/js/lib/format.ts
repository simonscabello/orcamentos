export const formatCurrency = (cents: number) =>
    new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(cents / 100);

export const formatDate = (date?: string | null) => {
    const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (!match) return '';

    const [, year, month, day] = match;

    return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(
        new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))),
    );
};

/**
 * Converte o valor digitado em centavos.
 *
 * Trata o padrão brasileiro: a vírgula é sempre decimal e o ponto é separador
 * de milhar quando os grupos têm três dígitos (1.200 = mil e duzentos reais).
 * Um único ponto seguido de um ou dois dígitos ainda é aceito como decimal
 * (10.5 = dez reais e cinquenta centavos).
 *
 * Sinal negativo, letras, separadores repetidos ("10,,50") ou fora do padrão
 * tornam o valor inválido e devolvem 0
 * (o servidor então pede um valor maior que zero), em vez de descartar o que
 * não é dígito e transformar "-10,00" em R$ 10,00.
 */
const normalizeMoney = (value: string) => value.replace(/R\$|\s|\u00a0/gi, '');

/** Diz se o texto é um valor em reais que `moneyToCents` sabe converter. */
export const isMoneyInput = (value: string) => {
    const normalized = normalizeMoney(value);

    return (
        /^(\d+|\d{1,3}(\.\d{3})+)(,\d*)?$/.test(normalized) ||
        /^\d*\.\d{1,2}$/.test(normalized) ||
        /^,\d{1,2}$/.test(normalized)
    );
};

export const moneyToCents = (value: string) => {
    const normalized = normalizeMoney(value);

    if (!isMoneyInput(normalized)) return 0;

    const toCents = (whole: string, decimal: string) =>
        Number(whole.replace(/\D/g, '') || '0') * 100 +
        Number(decimal.padEnd(2, '0').slice(0, 2));

    if (normalized.includes(',')) {
        const [whole, decimal = ''] = normalized.split(',');

        return toCents(whole, decimal.replace(/\D/g, ''));
    }

    const groups = normalized.split('.');

    if (groups.length === 1) {
        return Number(normalized.replace(/\D/g, '')) * 100;
    }

    const last = groups[groups.length - 1].replace(/\D/g, '');
    const looksLikeThousands = groups
        .slice(1)
        .every((group) => group.replace(/\D/g, '').length === 3);

    if (looksLikeThousands) {
        return Number(normalized.replace(/\D/g, '')) * 100;
    }

    return toCents(groups.slice(0, -1).join(''), last);
};

/** Data de hoje (AAAA-MM-DD) no fuso do aparelho; toISOString usaria UTC e viraria o dia após as 21h. */
export const todayIsoDate = (date = new Date()) =>
    [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');

/** Soma dias a uma data AAAA-MM-DD sem passar pelo fuso horário. */
export const addDaysToIsoDate = (isoDate: string, days: number) => {
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + days));

    return date.toISOString().slice(0, 10);
};

export const centsToInput = (cents: number) =>
    (cents / 100).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

export const formatEstimateNumber = (number: number) =>
    `#${String(number).padStart(3, '0')}`;

export const greeting = (date = new Date()) => {
    const hour = date.getHours();

    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';

    return 'Boa noite';
};

export const firstName = (name?: string | null) =>
    name?.trim().split(/\s+/)[0] ?? '';

/** Formata telefones brasileiros; devolve o valor original quando não reconhece. */
export const formatPhone = (phone?: string | null) => {
    const digits = phone?.replace(/\D/g, '') ?? '';

    if (digits.length === 11) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }

    if (digits.length === 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return phone ?? '';
};

/** Encaixa os caracteres num padrão ("#" = caractere), sem separador sobrando no fim. */
const applyPattern = (chars: string, pattern: string) => {
    let result = '';
    let index = 0;

    for (const symbol of pattern) {
        if (index >= chars.length) break;

        result += symbol === '#' ? chars[index++] : symbol;
    }

    return result;
};

/** Máscara de telefone enquanto digita: (27) 3321-1234 ou (27) 99716-8860. */
export const maskPhone = (value: string) => {
    let digits = value.replace(/\D/g, '');

    // Número colado com o código do país (+55).
    if (digits.length > 11 && digits.startsWith('55')) {
        digits = digits.slice(2);
    }

    digits = digits.slice(0, 11);

    return applyPattern(
        digits,
        digits.length > 10 ? '(##) #####-####' : '(##) ####-####',
    );
};

/**
 * Máscara de CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00) enquanto digita.
 * O CNPJ pode ter letras nas 12 primeiras posições (CNPJ alfanumérico).
 */
export const maskDocument = (value: string) => {
    const chars = value
        .toUpperCase()
        .replace(/[^0-9A-Z]/g, '')
        .slice(0, 14);

    return /^\d{0,11}$/.test(chars)
        ? applyPattern(chars, '###.###.###-##')
        : applyPattern(chars, '##.###.###/####-##');
};
