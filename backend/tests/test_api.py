SAMPLE_GOOD_PSQI = {
    "p1": "23:00",
    "p2": 10,
    "p3": "06:30",
    "p4": 7.0,
    "p5_1": 0,
    "p5_2": 0,
    "p5_3": 0,
    "p5_4": 0,
    "p5_5": 0,
    "p5_6": 0,
    "p5_7": 0,
    "p5_8": 0,
    "p5_9": 0,
    "p5_10": 0,
    "answer_p5_10": None,
    "p6": 0,
    "p7": 0,
    "p8": 0,
    "p9": 0,
}

SAMPLE_POOR_PSQI = {
    "p1": "01:30",
    "p2": 75,
    "p3": "06:00",
    "p4": 4.0,
    "p5_1": 3,
    "p5_2": 3,
    "p5_3": 2,
    "p5_4": 0,
    "p5_5": 0,
    "p5_6": 1,
    "p5_7": 2,
    "p5_8": 2,
    "p5_9": 0,
    "p5_10": 1,
    "answer_p5_10": "=CMD|' /C calc'!A0",
    "p6": 3,
    "p7": 1,
    "p8": 3,
    "p9": 2,
}


def test_health_and_model_card_public(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True
    assert body["database"] == "ok"

    card_res = client.get("/api/v1/model-card")
    assert card_res.status_code == 200
    card = card_res.json()
    assert card["dataset"]["total_samples"] == 101
    assert card["validation"]["test_accuracy"] == 0.9677
    assert len(card["scenarios"]) == 6
    assert "nim" not in card_res.text.lower()


def test_simulate_public_and_validation(client):
    res = client.post("/api/v1/assessments/simulate", json=SAMPLE_POOR_PSQI)
    assert res.status_code == 200
    data = res.json()
    assert data["global_psqi_score"] > 5
    assert data["clinical_result"] == "Buruk"
    assert data["predicted_result"] == "Buruk"
    assert len(data["feature_contributions"]) == 7
    assert data["cohort_component_means"] is not None

    bad_payload = dict(SAMPLE_GOOD_PSQI, p1="25:99")
    bad_res = client.post("/api/v1/assessments/simulate", json=bad_payload)
    assert bad_res.status_code == 422


def test_auth_assessments_and_rbac_flow(client, admin_account):
    # Register student (attempting role injection must be ignored)
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "email": "student@upnvj.ac.id",
            "password": "StrongPassword123!",
            "full_name": "Budi Santoso",
            "nim": "2310512099",
            "jenis_kelamin": "Laki-laki",
            "angkatan": "2023",
            "program_studi": "S1 Informatika",
            "role": "admin",
        },
    )
    assert reg_res.status_code == 201
    student_auth = reg_res.json()
    assert student_auth["user"]["role"] == "user"
    student_headers = {"Authorization": f"Bearer {student_auth['access_token']}"}

    # Profile patch cannot escalate role
    patch_res = client.patch(
        "/api/v1/auth/profile",
        headers=student_headers,
        json={"program_studi": "S1 Sains Data", "role": "admin"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["program_studi"] == "S1 Sains Data"
    assert patch_res.json()["role"] == "user"

    # Submit two assessments
    a1 = client.post("/api/v1/assessments", headers=student_headers, json=SAMPLE_POOR_PSQI)
    a2 = client.post("/api/v1/assessments", headers=student_headers, json=SAMPLE_GOOD_PSQI)
    assert a1.status_code == 201
    assert a2.status_code == 201

    # Student history & trend summary
    hist = client.get("/api/v1/assessments/me", headers=student_headers)
    assert hist.status_code == 200
    hist_data = hist.json()
    assert hist_data["summary"]["total_assessments"] == 2
    assert hist_data["summary"]["score_delta_vs_previous"] < 0

    # Student cannot access admin endpoints
    assert client.get("/api/v1/admin/analytics").status_code == 401
    assert client.get("/api/v1/admin/analytics", headers=student_headers).status_code == 403

    # Admin login & analytics
    admin_login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@turulab.dev", "password": "AdminPass123!"},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    analytics = client.get("/api/v1/admin/analytics", headers=admin_headers)
    assert analytics.status_code == 200
    an_data = analytics.json()
    assert an_data["kpis"]["total_students"] == 1
    assert an_data["kpis"]["total_assessments"] == 2
    assert len(an_data["correlation_matrix"]["labels"]) == 8

    # Paginated assessments & users
    paged = client.get("/api/v1/admin/assessments?page=1&page_size=1", headers=admin_headers)
    assert paged.status_code == 200
    assert paged.json()["total"] == 2
    assert paged.json()["total_pages"] == 2

    users_res = client.get("/api/v1/admin/users?search=Budi", headers=admin_headers)
    assert users_res.status_code == 200
    assert users_res.json()["total"] == 1
    assert users_res.json()["items"][0]["assessment_count"] == 2

    # CSV export neutralizes formula injection
    csv_res = client.get("/api/v1/admin/assessments/export", headers=admin_headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "'=CMD|' /C calc'!A0" in csv_res.text

    # Admin cannot delete self
    self_del = client.delete(f"/api/v1/admin/users/{admin_account.id}", headers=admin_headers)
    assert self_del.status_code == 400
    # Admin can delete assessment
    del_id = a1.json()["id"]
    assert client.delete(f"/api/v1/admin/assessments/{del_id}", headers=admin_headers).status_code == 204
