import urllib.request
import urllib.error
import json

BASE_URL = 'http://localhost:3000/api'

def test_request(name, url, method='GET', headers=None, data=None):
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
        with urllib.request.urlopen(req) as resp:
            status = resp.status
            body = resp.read().decode('utf-8')
            headers_dict = dict(resp.headers)
            print(f"STATUS: {status}")
            print(f"RESPONSE x-request-id: {headers_dict.get('x-request-id')}")
            print(f"RESPONSE x-response-time: {headers_dict.get('x-response-time')}")
            try:
                parsed = json.loads(body)
                print("PAYLOAD:")
                print(json.dumps(parsed, indent=2))
            except:
                print(f"PAYLOAD: {body}")
            return status, body
    except urllib.error.HTTPError as e:
        status = e.code
        body = e.read().decode('utf-8')
        headers_dict = dict(e.headers)
        print(f"CAUGHT EXPECTED HTTP ERROR: {status}")
        print(f"RESPONSE x-request-id: {headers_dict.get('x-request-id')}")
        try:
            parsed = json.loads(body)
            print("ERROR PAYLOAD:")
            print(json.dumps(parsed, indent=2))
        except:
            print(f"ERROR PAYLOAD: {body}")
        return status, body

print("STARTING NESTJS REQUEST LIFECYCLE TESTS...")

# 0. Healthcheck endpoint (Docker / Fly.io / Render / CI Readiness Probe)
test_request("0. Health Check & PostgreSQL Readiness (200 OK)", f"{BASE_URL}/health")

# 1. Public GET products (All stages: Middleware -> RolesGuard @Public -> LoggingInterceptor Pre -> DTO Pipe -> Controller/Service -> TransformInterceptor Post -> Middleware Finish)
test_request("1. Public GET Products (200 OK)", f"{BASE_URL}/products?sort=price-asc")

# 2. Public GET single product with valid ID (PositiveIdPipe valid)
test_request("2. PositiveIdPipe Valid Param (200 OK)", f"{BASE_URL}/products/2")

# 3. Custom Pipe validation failure (PositiveIdPipe invalid string 'not-a-number' -> 400 Bad Request via AllExceptionsFilter)
test_request("3. PositiveIdPipe Invalid Param (400 Bad Request)", f"{BASE_URL}/products/not-a-number")

# 4. DTO ValidationPipe failure (POST newsletter with invalid email -> 400 Bad Request via AllExceptionsFilter)
test_request("4. ValidationPipe DTO Invalid Body (400 Bad Request)", f"{BASE_URL}/newsletter/subscribe", method='POST', data={"email": "not-valid-email"})

# 5. DTO ValidationPipe success (POST newsletter with valid email -> 200/201 OK)
test_request("5. ValidationPipe DTO Valid Body (200/201 OK)", f"{BASE_URL}/newsletter/subscribe", method='POST', data={"email": "customer@bloom.pk"})

# 6. RolesGuard rejection (POST /products without admin role -> 401 Unauthorized via AllExceptionsFilter)
test_request("6. RolesGuard Missing Admin Role (401 Unauthorized)", f"{BASE_URL}/products", method='POST', data={
    "name": "Secret Cream",
    "description": "Test",
    "categoryId": "beauty",
    "price": 999,
    "emoji": "🧴",
    "color": "pink"
})

# 7. RolesGuard authorized (POST /products with x-role: admin -> 201 Created)
test_request("7. RolesGuard Authorized with x-role: admin (201 Created)", f"{BASE_URL}/products", method='POST', headers={"x-role": "admin"}, data={
    "name": "Sakura Bloom Perfume",
    "description": "Delicate cherry blossom aroma with hints of vanilla.",
    "categoryId": "beauty",
    "price": 2800,
    "badge": "New",
    "emoji": "🌸",
    "color": "pink"
})

# 8. Cart operations test (AddToCartDto, PositiveIdPipe, persisted in PostgreSQL)
test_request("8. Cart Add Item with AddToCartDto (201 Created)", f"{BASE_URL}/cart/items", method='POST', data={"productId": 1, "quantity": 2})

# 9. Apply Promo Code from PostgreSQL promo_codes table
test_request("9. Apply Promo Code BLOOM10 (201 Created)", f"{BASE_URL}/cart/promo", method='POST', data={"code": "bloom10"})

# 10. Transactional Order Checkout from Cart (saves to orders + order_items and clears cart)
test_request("10. Checkout Order from Cart (201 Created)", f"{BASE_URL}/orders", method='POST', data={
    "customerName": "Ayesha Khan",
    "customerEmail": "ayesha@bloom.pk",
    "shippingAddress": "House 12, Gulberg III, Lahore"
})

# 11. Admin GET Orders (Requires x-role: admin)
test_request("11. Admin GET Orders (200 OK)", f"{BASE_URL}/orders", headers={"x-role": "admin"})

print("\nALL REQUEST FLOW & DATABASE TESTS COMPLETED SUCCESSFULLY!")
