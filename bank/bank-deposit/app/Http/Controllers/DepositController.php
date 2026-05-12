<?php

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\Deposit;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DepositController extends Controller
{
    public function index(Request $request)
    {
        $query = Deposit::with('account.client')->latest();

        if ($request->user()->role !== 'admin') {
            $query->whereHas('account', function($q) use ($request) {
                $q->where('client_id', $request->user()->client_id);
            });
        }

        return response()->json($query->get());
    }

    public function show(Request $request, $id)
    {
        $deposit = Deposit::with('account.client')->findOrFail($id);

        if ($request->user()->role !== 'admin' && $deposit->account->client_id !== $request->user()->client_id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($deposit);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_id' => 'required|exists:accounts,id',
            'amount'     => 'required|numeric|min:1',
            'currency'   => 'sometimes|string|max:10',
            'notes'      => 'nullable|string|max:500',
        ]);

        $account = Account::findOrFail($validated['account_id']);

        if ($account->status !== 'active') {
            return response()->json(['message' => 'Account is not active'], 422);
        }

        $deposit = null;
        DB::transaction(function () use ($validated, $account, &$deposit) {
            $validated['reference'] = 'DEP-' . strtoupper(Str::random(8));
            $validated['status'] = 'completed';

            $deposit = Deposit::create($validated);

            // Update account balance
            $account->balance += $validated['amount'];
            $account->save();

            // Log transaction
            Transaction::create([
                'account_id'    => $account->id,
                'type'          => 'deposit',
                'amount'        => $validated['amount'],
                'description'   => 'Deposit ref: ' . $deposit->reference,
                'balance_after' => $account->balance,
            ]);
        });

        return response()->json($deposit->load('account.client'), 201);
    }

    public function destroy($id)
    {
        Deposit::findOrFail($id)->delete();
        return response()->json(['message' => 'Deposit deleted'], 200);
    }
}
