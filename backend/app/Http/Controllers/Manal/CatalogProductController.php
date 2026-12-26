<?php

namespace App\Http\Controllers\Manal;

use App\Http\Controllers\Controller;
use App\Models\Manal\Catalog;
use Illuminate\Http\Request;

class CatalogProductController extends Controller
{
    public function indexByStore(Request $request)
    {
        $idStore = $request->id;
        $listOfProducts = Catalog::where('Id_stores', $idStore)->get();
        return response()->json(compact('listOfProducts'));
    }

    public function show(Request $request)
    {
        $idProduct = $request->id;
        $selectedProduct = Catalog::find($idProduct);

        if (!$selectedProduct) {
            return response()->json(['errorMsg' => 'Product not found'], 404);
        }

        return response()->json(compact('selectedProduct'));
    }
}
