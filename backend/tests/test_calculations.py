from backend.calculations.water import water_intensity
from backend.calculations.waste import waste_diverted_ratio
from backend.calculations.biodiversity import sealed_area_ratio
from backend.calculations.workforce import average_training_hours, collective_bargaining_coverage
from backend.calculations.emissions import total_ghg_emissions

def test_zero_division_protection():
    assert water_intensity(100.0, 0.0) == 0.0
    assert waste_diverted_ratio(50.0, 0.0) == 0.0
    assert sealed_area_ratio(500.0, 0.0) == 0.0
    assert average_training_hours(100.0, 0) == 0.0
    assert collective_bargaining_coverage(10, 0) == 0.0

def test_mathematical_correctness():
    assert waste_diverted_ratio(25.0, 100.0) == 25.0
    assert total_ghg_emissions(10.5, 5.2, 2.1) == 17.8
    assert collective_bargaining_coverage(45, 50) == 90.0
