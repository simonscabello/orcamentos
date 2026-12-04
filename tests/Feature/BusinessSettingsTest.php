<?php

use App\Models\User;

it('updates the business shown on the estimates', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', [
            'name' => 'Funilaria Central',
            'owner_name' => 'Ana',
            'phone' => '27999990000',
            'document' => '23682756000128',
            'address' => 'Rua Campina Grande, 39',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/settings/business');

    expect($user->business->fresh())
        ->name->toBe('Funilaria Central')
        ->address->toBe('Rua Campina Grande, 39');
});

it('rejects an address longer than the column allows', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from('/settings/business')
        ->put('/settings/business', ['name' => 'Funilaria Central', 'address' => str_repeat('a', 256)])
        ->assertSessionHasErrors(['address' => 'O endereço informado é muito longo.']);

    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Funilaria Central', 'address' => str_repeat('a', 255)])
        ->assertSessionHasNoErrors();
});

it('stores the masked phone and document as plain characters', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', [
            'name' => 'Funilaria Central',
            'phone' => '+55 (27) 99716-8860',
            'document' => '23.682.756/0001-28',
        ])
        ->assertSessionHasNoErrors();

    expect($user->business->fresh())
        ->phone->toBe('27997168860')
        ->document->toBe('23682756000128');

    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Funilaria Central', 'phone' => '(27) 3321-1234', 'document' => '123.456.789-00'])
        ->assertSessionHasNoErrors();

    expect($user->business->fresh())
        ->phone->toBe('2733211234')
        ->document->toBe('12345678900');
});

it('accepts an alphanumeric CNPJ in uppercase', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Funilaria Central', 'document' => '12.abc.345/01de-35'])
        ->assertSessionHasNoErrors();

    expect($user->business->fresh()->document)->toBe('12ABC34501DE35');
});

it('clears the phone and document when they are left blank', function () {
    $user = User::factory()->create();
    $user->business->update(['phone' => '27997168860', 'document' => '23682756000128']);

    $this->actingAs($user)
        ->put('/settings/business', ['name' => 'Funilaria Central', 'phone' => '', 'document' => ''])
        ->assertSessionHasNoErrors();

    expect($user->business->fresh())
        ->phone->toBeNull()
        ->document->toBeNull();
});

it('rejects an incomplete phone or document with a clear message', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->from('/settings/business')
        ->put('/settings/business', ['name' => 'Funilaria Central', 'phone' => '(27) 9971', 'document' => '123.456.789'])
        ->assertSessionHasErrors([
            'phone' => "Informe o telefone com DDD, como (27)\u{00A0}99999-8888.",
            'document' => 'Informe um CPF com 11 dígitos ou um CNPJ com 14 caracteres.',
        ]);
});
