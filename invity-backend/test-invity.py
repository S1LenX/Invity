import requests

BASE = "http://localhost:5000"

# 1) Login
login_resp = requests.post(
    f"{BASE}/api/auth/login",
    json={"email": "admin@invity.com", "password": "$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa"}
)
print("Login status:", login_resp.status_code)
print(login_resp.json())

if login_resp.status_code != 200:
    raise SystemExit("Login failed — check server and route")

token = login_resp.json().get("token")
if not token:
    raise SystemExit("No token in response")

# 2) Get products
headers = {"Authorization": f"Bearer {token}"}
products_resp = requests.get(f"{BASE}/api/products", headers=headers)
print("Products status:", products_resp.status_code)
print(products_resp.json())
