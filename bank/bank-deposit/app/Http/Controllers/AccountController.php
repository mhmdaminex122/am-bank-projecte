<?php

namespace App\Http\Controllers;

use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AccountController extends Controller
{
    public function index(Request $request)
    {
        $query = Account::with('client')->latest();

        if ($request->user()->role !== 'admin') {
            $query->where('client_id', $request->user()->client_id);
        }

        return response()->json($query->get());
    }

    public function show(Request $request, $id)
    {
        $account = Account::with('client', 'deposits', 'transactions')->findOrFail($id);

        if ($request->user()->role !== 'admin' && $account->client_id !== $request->user()->client_id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($account);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'currency'  => 'sometimes|string|max:10',
            'status'    => 'sometimes|in:active,inactive,frozen',
        ]);

        $validated['account_number'] = 'ACC-' . strtoupper(Str::random(10));
        $validated['balance'] = 0.00;

        $account = Account::create($validated);
        return response()->json($account->load('client'), 201);
    }

    public function update(Request $request, $id)
    {
        $account = Account::findOrFail($id);

        $validated = $request->validate([
            'currency' => 'sometimes|string|max:10',
            'status'   => 'sometimes|in:active,inactive,frozen',
        ]);

        $account->update($validated);
        return response()->json($account->load('client'));
    }

    public function destroy($id)
    {
        Account::findOrFail($id)->delete();
        return response()->json(['message' => 'Account deleted successfully'], 200);
    }
}
