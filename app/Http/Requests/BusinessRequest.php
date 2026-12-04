<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BusinessRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Telefone e CPF/CNPJ chegam com máscara do formulário; no banco ficam só
     * os caracteres, e o PDF formata na hora de exibir.
     */
    protected function prepareForValidation(): void
    {
        $phone = preg_replace('/\D+/', '', (string) $this->input('phone')) ?? '';

        // Número colado com o código do país (+55).
        if (strlen($phone) > 11 && str_starts_with($phone, '55')) {
            $phone = substr($phone, 2);
        }

        // O CNPJ alfanumérico tem letras nas 12 primeiras posições.
        $document = strtoupper(preg_replace('/[^0-9A-Za-z]+/', '', (string) $this->input('document')) ?? '');

        $this->merge(array_intersect_key(
            ['phone' => $phone ?: null, 'document' => $document ?: null],
            $this->all(),
        ));
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'owner_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^\d{10,11}$/'],
            'document' => ['nullable', 'string', 'regex:/^(\d{11}|[0-9A-Z]{12}\d{2})$/'],
            'address' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Informe o nome da oficina.',
            'name.max' => 'O nome da oficina é muito longo.',
            'owner_name.max' => 'O nome do responsável é muito longo.',
            'phone.regex' => "Informe o telefone com DDD, como (27)\u{00A0}99999-8888.",
            'document.regex' => 'Informe um CPF com 11 dígitos ou um CNPJ com 14 caracteres.',
            'address.max' => 'O endereço informado é muito longo.',
        ];
    }
}
