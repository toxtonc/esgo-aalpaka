def water_consumption(withdrawn_m3: float, discharged_m3: float) -> float:
    """VSME Disclosure B6: Water Consumption."""
    return round(withdrawn_m3 - discharged_m3, 2)

def water_intensity(water_consumption_m3: float, turnover_eur: float) -> float:
    """VSME Disclosure B6: Water Intensity per EUR of turnover."""
    if turnover_eur == 0:
        return 0.0
    return round(water_consumption_m3 / turnover_eur, 8)
