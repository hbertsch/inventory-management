"""
Tests for the report endpoints (quarterly and monthly trends).
"""


class TestReportEndpoints:
    """Test suite for /api/reports/* endpoints."""

    def test_quarterly_structure(self, client):
        response = client.get("/api/reports/quarterly")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0
        for quarter in data:
            for field in ["quarter", "total_orders", "total_revenue", "avg_order_value", "fulfillment_rate"]:
                assert field in quarter

    def test_monthly_trends_structure(self, client):
        response = client.get("/api/reports/monthly-trends")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0
        for month in data:
            for field in ["month", "order_count", "revenue"]:
                assert field in month

    def test_warehouse_filter_matches_orders(self, client):
        orders = client.get("/api/orders?warehouse=Tokyo").json()

        quarterly = client.get("/api/reports/quarterly?warehouse=Tokyo").json()
        monthly = client.get("/api/reports/monthly-trends?warehouse=Tokyo").json()

        assert sum(q["total_orders"] for q in quarterly) == len(orders)
        assert sum(m["order_count"] for m in monthly) == len(orders)

    def test_category_and_status_filter_matches_orders(self, client):
        query = "category=Sensors&status=Delivered"
        orders = client.get(f"/api/orders?{query}").json()

        quarterly = client.get(f"/api/reports/quarterly?{query}").json()
        monthly = client.get(f"/api/reports/monthly-trends?{query}").json()

        assert sum(q["total_orders"] for q in quarterly) == len(orders)
        assert sum(m["order_count"] for m in monthly) == len(orders)

    def test_quarter_filter(self, client):
        quarterly = client.get("/api/reports/quarterly?month=Q2-2025").json()
        monthly = client.get("/api/reports/monthly-trends?month=Q2-2025").json()

        assert [q["quarter"] for q in quarterly] == ["Q2-2025"]
        assert [m["month"] for m in monthly] == ["2025-04", "2025-05", "2025-06"]
