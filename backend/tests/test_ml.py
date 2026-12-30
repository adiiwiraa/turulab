import math

from app.services.ml import ml_service


def test_model_loads_and_probabilities_sum_to_one():
    assert ml_service.is_loaded is True
    good_scores = {"C1": 0, "C2": 0, "C3": 0, "C4": 0, "C5": 0, "C6": 0, "C7": 0}
    poor_scores = {"C1": 3, "C2": 3, "C3": 3, "C4": 2, "C5": 2, "C6": 1, "C7": 3}

    out_good = ml_service.predict_with_contributions(good_scores)
    out_poor = ml_service.predict_with_contributions(poor_scores)

    assert out_good.predicted_result == "Baik"
    assert out_poor.predicted_result == "Buruk"
    assert math.isclose(out_good.prob_good + out_good.prob_poor, 1.0, abs_tol=1e-4)
    assert math.isclose(out_poor.prob_good + out_poor.prob_poor, 1.0, abs_tol=1e-4)


def test_saabas_contributions_reconstruct_predicted_probability():
    samples = [
        {"C1": 1, "C2": 1, "C3": 0, "C4": 0, "C5": 1, "C6": 0, "C7": 1},
        {"C1": 2, "C2": 3, "C3": 2, "C4": 1, "C5": 2, "C6": 0, "C7": 2},
        {"C1": 3, "C2": 2, "C3": 3, "C4": 3, "C5": 2, "C6": 2, "C7": 3},
    ]
    for scores in samples:
        out = ml_service.predict_with_contributions(scores)
        assert len(out.feature_contributions) == 7
        reconstructed = out.base_value_poor + sum(
            item.contribution for item in out.feature_contributions
        )
        assert math.isclose(reconstructed, out.prob_poor, abs_tol=1e-4)
