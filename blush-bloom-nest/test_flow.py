import urllib.request
import urllib.error
import json
import os
import sys

BASE_URL = os.environ.get('API_BASE_URL', 'http://localhost:3000/api').rstrip('/')
RESULTS = []


def test_request(name, url, method='GET', headers=None, data=None, expected_statuses=(200,), contains=None):
    print(f"\n==========================================")
    print(f"TEST: {name}")
    print(f"REQUEST: {method} {url}")
    if headers:
        print(f"HEADERS: {headers}")
    if data:
        print(f"BODY: {json.dumps(data)}")

    req_headers = {'Content-Type': 'application/json'}
    if headers:
        req_headers.update(headers)

    req_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=req_data, headers=req_headers, method=method)

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            status = resp.status
            body = resp.read().decode('utf-8')
            headers_dict = dict(resp.headers)
            print(f"STATUS: {status} (expected {expected_statuses})")
            print(f"RESPONSE x-request-id: {headers_dict.get('x-request-id')}")
            print(f"RESPONSE x-response-time: {headers_dict.get('x-response-time')}")
            try:
                parsed = json.loads(body)
                print("PAYLOAD:")
                print(json.dumps(parsed, indent=2))
            except Exception:
                print(f"PAYLOAD: {body}")
    except urllib.error.HTTPError as e:
        status = e.code
        body = e.read().decode('utf-8')
        headers_dict = dict(e.headers)
        print(f"HTTP STATUS: {status} (expected {expected_statuses})")
        print(f"RESPONSE x-request-id: {headers_dict.get('x-request-id')}")
        try:
            parsed = json.loads(body)
            print("ERROR PAYLOAD:")
            print(json.dumps(parsed, indent=2))
        except Exception:
            print(f"ERROR PAYLOAD: {body}")
    except Exception as e:
        print(f"REQUEST FAILED: {e}")
        RESULTS.append((name, False, f"exception: {e}"))
        return None, ""

    ok = status in expected_statuses
    detail = f"status={status}"
    if ok and contains and contains not in body:
        ok = False
        detail += f", missing '{contains}'"

    RESULTS.append((name, ok, detail))
    print(f"RESULT: {'PASS' if ok else 'FAIL'} ({detail})")
    return status, body


print(f"STARTING NESTJS REQUEST LIFECYCLE TESTS against {BASE_URL}...")

# 0. Healthcheck endpoint (Docker / Render / CI Readiness Probe)
test_request(
    "0. Health Check & PostgreSQL Readiness (200 OK)",
    f"{BASE_URL}/health",
    expected_statuses=(200,),
    contains='"connected"',
)

# 1. Public GET products
test_request(
    "1. Public GET Products (200 OK)",
    f"{BASE_URL}/products?sort=price-asc",
    expected_statuses=(200,),
)

# 2. Public GET single product with valid ID
test_request(
    "2. PositiveIdPipe Valid Param (200 OK)",
    f"{BASE_URL}/products/2",
    expected_statuses=(200,),
)

# 3. Custom Pipe validation failure (PositiveIdPipe -> 400)
test_request(
    "3. PositiveIdPipe Invalid Param (400 Bad Request)",
    f"{BASE_URL}/products/not-a-number",
    expected_statuses=(400,),
)

# 4. DTO ValidationPipe failure (invalid email -> 400)
test_request(
    "4. ValidationPipe DTO Invalid Body (400 Bad Request)",
    f"{BASE_URL}/newsletter/subscribe",
    method='POST',
    data={"email": "not-valid-email"},
    expected_statuses=(400,),
)

# 5. DTO ValidationPipe success (valid email -> 200/201)
test_request(
    "5. ValidationPipe DTO Valid Body (200/201 OK)",
    f"{BASE_URL}/newsletter/subscribe",
    method='POST',
    data={"email": "customer@bloom.pk"},
    expected_statuses=(200, 201),
)

# 6. RolesGuard rejection (missing admin role -> 401)
test_request(
    "6. RolesGuard Missing Admin Role (401 Unauthorized)",
    f"{BASE_URL}/products",
    method='POST',
    data={
        "name": "Secret Cream",
        "description": "Test",
        "categoryId": "beauty",
        "price": 999,
        "emoji": "🧴",
        "color": "pink",
    },
    expected_statuses=(401,),
)

# 7. RolesGuard authorized (x-role: admin -> 201)
test_request(
    "7. RolesGuard Authorized with x-role: admin (201 Created)",
    f"{BASE_URL}/products",
    method='POST',
    headers={"x-role": "admin"},
    data={
        "name": "Sakura Bloom Perfume",
        "description": "Delicate cherry blossom aroma with hints of vanilla.",
        "categoryId": "beauty",
        "price": 2800,
        "badge": "New",
        "emoji": "🌸",
        "color": "pink",
    },
    expected_statuses=(201,),
)

# 8. Cart operations test
test_request(
    "8. Cart Add Item with AddToCartDto (201 Created)",
    f"{BASE_URL}/cart/items",
    method='POST',
    data={"productId": 1, "quantity": 2},
    expected_statuses=(201,),
)

# 9. Apply Promo Code from PostgreSQL promo_codes table
test_request(
    "9. Apply Promo Code BLOOM10 (200/201 OK)",
    f"{BASE_URL}/cart/promo",
    method='POST',
    data={"code": "bloom10"},
    expected_statuses=(200, 201),
)

# 10. Transactional Order Checkout from Cart
test_request(
    "10. Checkout Order from Cart (201 Created)",
    f"{BASE_URL}/orders",
    method='POST',
    data={
        "customerName": "Ayesha Khan",
        "customerEmail": "ayesha@bloom.pk",
        "shippingAddress": "House 12, Gulberg III, Lahore",
    },
    expected_statuses=(201,),
)

# 11. Admin GET Orders (Requires x-role: admin)
test_request(
    "11. Admin GET Orders (200 OK)",
    f"{BASE_URL}/orders",
    headers={"x-role": "admin"},
    expected_statuses=(200,),
)

passed = sum(1 for _, ok, _ in RESULTS if ok)
failed = len(RESULTS) - passed
print("\n==========================================")
print(f"TEST SUMMARY: {passed}/{len(RESULTS)} PASSED, {failed} FAILED")
for name, ok, detail in RESULTS:
    print(f"  [{'PASS' if ok else 'FAIL'}] {name} -> {detail}")

if failed > 0:
    sys.exit(1)

print("\nALL REQUEST FLOW & DATABASE TESTS PASSED SUCCESSFULLY!")
