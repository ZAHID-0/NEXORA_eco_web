import json
import os
import re
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[4]
ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
DATA_DIR = BASE_DIR / "frontend" / "src" / "data" / "zahid"


def load_env():
    if not ENV_PATH.is_file():
        return
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def load_json(path):
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []


def build_prompt(stores, products):
    return (
        "You are Nexora's shopping assistant. Help the shopper find products, stores, or both "
        "using ONLY the catalog below. Prices are in Mad. Do not invent IDs.\n\n"
        "Reply with ONLY valid JSON:\n"
        '{"reply": "short helpful answer", "suggestionType": "product|store|both|none", '
        '"products": [{"id": "id", "reason": "short reason"}], '
        '"stores": [{"id": "id", "reason": "short reason"}]}\n\n'
        f"STORES:\n{json.dumps(stores, ensure_ascii=False)}\n\n"
        f"PRODUCTS:\n{json.dumps(products, ensure_ascii=False)}"
    )


def parse_json(text):
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        return json.loads(match.group(0)) if match else {}


def call_openrouter(message, history, stores, products, api_key):
    model = os.environ.get("OPENROUTER_MODEL", "openrouter/auto")
    referer = os.environ.get("APP_URL", "http://localhost:8000")

    messages = [{"role": "system", "content": build_prompt(stores, products)}]
    for m in history[-6:]:
        messages.append({
            "role": "assistant" if m.get("role") == "assistant" else "user",
            "content": str(m.get("content", "")),
        })
    messages.append({"role": "user", "content": message})

    body = {"model": model, "messages": messages, "temperature": 0.4}
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "HTTP-Referer": referer,
            "X-Title": "Nexora Shopping Assistant",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    return parse_json(data["choices"][0]["message"]["content"])


def clean_result(raw, stores, products, engine):
    valid_product_ids = {str(p.get("id")) for p in products}
    valid_store_ids = {str(s.get("id")) for s in stores}

    matched_products = [
        {"id": str(item["id"]), "reason": str(item.get("reason", "Matches your request"))}
        for item in raw.get("products", [])[:4]
        if isinstance(item, dict) and str(item.get("id")) in valid_product_ids
    ]
    matched_stores = [
        {"id": str(item["id"]), "reason": str(item.get("reason", "Matches your request"))}
        for item in raw.get("stores", [])[:3]
        if isinstance(item, dict) and str(item.get("id")) in valid_store_ids
    ]

    if matched_products and matched_stores:
        suggestion_type = "both"
    elif matched_products:
        suggestion_type = "product"
    elif matched_stores:
        suggestion_type = "store"
    else:
        suggestion_type = "none"

    return {
        "reply": str(raw.get("reply", "")).strip(),
        "suggestionType": suggestion_type,
        "products": matched_products,
        "stores": matched_stores,
        "engine": engine,
    }


def attach_details(result, stores, products):
    store_map = {str(s.get("id")): s for s in stores}
    product_map = {str(p.get("id")): p for p in products}

    result["stores"] = [
        {
            "id": item["id"],
            "name": store_map[item["id"]].get("name", ""),
            "category": store_map[item["id"]].get("category", ""),
            "city": store_map[item["id"]].get("city", ""),
            "logo": store_map[item["id"]].get("logo", ""),
            "reason": item["reason"],
        }
        for item in result.get("stores", [])
        if item["id"] in store_map
    ]
    result["products"] = [
        {
            "id": item["id"],
            "name": product_map[item["id"]].get("name", ""),
            "price": product_map[item["id"]].get("price", 0),
            "oldPrice": product_map[item["id"]].get("oldPrice"),
            "image": product_map[item["id"]].get("image", ""),
            "stock": product_map[item["id"]].get("stock", 0),
            "storeName": store_map.get(str(product_map[item["id"]].get("storeId", "")), {}).get("name", ""),
            "reason": item["reason"],
        }
        for item in result.get("products", [])
        if item["id"] in product_map
    ]
    return result


def simple_match(message, stores, products):
    text = message.lower()
    words = [w for w in re.findall(r"[a-z0-9]+", text) if len(w) > 2]
    max_match = re.search(r"(?:under|below|max|less than)\s*(\d+)", text)
    max_price = float(max_match.group(1)) if max_match else None

    wants_store = any(w in text for w in ("store", "shop", "seller", "where"))
    wants_product = any(w in text for w in ("product", "buy", "item", "gift", "price", "under", "cheap")) or max_price is not None

    matched_stores = []
    for store in stores:
        haystack = f"{store.get('name', '')} {store.get('category', '')} {store.get('city', '')} {store.get('description', '')}".lower()
        hits = sum(1 for w in words if w in haystack)
        if hits > 0:
            matched_stores.append((hits, {"id": str(store["id"]), "reason": f"{store.get('category', '')} · {store.get('city', '')}".strip(" ·")}))
    matched_stores.sort(key=lambda x: x[0], reverse=True)

    matched_products = []
    for product in products:
        price = float(product.get("price", 0) or 0)
        if max_price is not None and price > max_price:
            continue
        haystack = f"{product.get('name', '')} {product.get('category', '')} {product.get('description', '')}".lower()
        hits = sum(1 for w in words if w in haystack)
        if hits > 0 or max_price is not None:
            reason = f"Within budget ({price:g} Mad)" if max_price is not None else f"{price:g} Mad"
            matched_products.append((hits, {"id": str(product["id"]), "reason": reason}))
    matched_products.sort(key=lambda x: x[0], reverse=True)

    picked_stores = [s for _, s in matched_stores[:3]] if (wants_store or not wants_product) else []
    picked_products = [p for _, p in matched_products[:4]] if (wants_product or not wants_store) else []

    if picked_products and picked_stores:
        reply, kind = "Here are some products and stores matching your request:", "both"
    elif picked_products:
        reply, kind = "Here are some products you should check out:", "product"
    elif picked_stores:
        reply, kind = "Here are some stores worth exploring:", "store"
    else:
        reply, kind = "I couldn't find matching items yet. Try asking by category, city, or budget.", "none"

    return {"reply": reply, "suggestionType": kind, "products": picked_products, "stores": picked_stores, "engine": "keyword"}


def answer(payload, enrich=False):
    message = str(payload.get("message", "")).strip()
    history = payload.get("history") or []
    stores = payload.get("stores") if "stores" in payload else load_json(DATA_DIR / "stores.json")
    products = payload.get("products") if "products" in payload else load_json(DATA_DIR / "products.json")

    if not message:
        return {"reply": "Tell me what you are looking for.", "suggestionType": "none", "products": [], "stores": [], "engine": "keyword"}

    if not stores and not products:
        return {"reply": "There are no stores or products available yet.", "suggestionType": "none", "products": [], "stores": [], "engine": "keyword"}

    result = None
    api_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if api_key:
        try:
            raw = call_openrouter(message, history, stores, products, api_key)
            if isinstance(raw, dict) and raw.get("reply"):
                result = clean_result(raw, stores, products, "openrouter")
        except (urllib.error.URLError, KeyError, IndexError, TimeoutError, json.JSONDecodeError):
            pass

    if result is None:
        result = simple_match(message, stores, products)

    return attach_details(result, stores, products) if enrich else result


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self):
        self.send_json(200, {"ok": True})

    def do_POST(self):
        if self.path != "/assist":
            self.send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(length).decode("utf-8")) if length > 0 else {}
            self.send_json(200, answer(payload, enrich=True))
        except Exception as exc:
            self.send_json(500, {"reply": f"AI server error: {exc}", "suggestionType": "none", "products": [], "stores": [], "engine": "error"})

    def log_message(self, format, *args):
        return


def main():
    load_env()
    if "--serve" in sys.argv:
        port = 8001
        server = HTTPServer(("127.0.0.1", port), Handler)
        print(f"Nexora AI assistant running on http://127.0.0.1:{port}/assist", flush=True)
        server.serve_forever()
        return

    payload = json.loads(sys.stdin.read() or "{}")
    print(json.dumps(answer(payload, enrich=False), ensure_ascii=False))


if __name__ == "__main__":
    main()
