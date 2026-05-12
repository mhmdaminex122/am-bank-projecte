<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with('account.client')->latest();

        if ($request->user()->role !== 'admin') {
            $query->whereHas('account', function($q) use ($request) {
                $q->where('client_id', $request->user()->client_id);
            });
        }

        return response()->json($query->get());
    }

    public function show(Request $request, $id)
    {
        $transaction = Transaction::with('account.client')->findOrFail($id);

        if ($request->user()->role !== 'admin' && $transaction->account->client_id !== $request->user()->client_id) {
            abort(403, 'Unauthorized');
        }

        return response()->json($transaction);
    }

    public function byAccount(Request $request, $accountId)
    {
        $query = Transaction::with('account.client')
            ->where('account_id', $accountId);

        if ($request->user()->role !== 'admin') {
            $query->whereHas('account', function($q) use ($request) {
                $q->where('client_id', $request->user()->client_id);
            });
        }

        return response()->json($query->latest()->get());
    }
}
