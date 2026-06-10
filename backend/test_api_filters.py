import requests

BASE_URL = "http://localhost:8000/api/products/"

def test_filter(params):
    print(f"Testing with params: {params}")
    try:
        response = requests.get(BASE_URL, params=params)
        data = response.json()
        print(f"Count: {data.get('count')}")
        results = data.get('results', [])
        for p in results[:3]:
            print(f" - {p['name']} ({p['category']['name']}) Price: {p['price']}")
    except Exception as e:
        print(f"Error: {e}")

print("--- ALL PRODUCTS ---")
test_filter({})

print("\n--- ELECTRONICS ONLY ---")
test_filter({'category__slug': 'electronics'})

print("\n--- ORDERING BY PRICE ---")
test_filter({'ordering': 'price'})
