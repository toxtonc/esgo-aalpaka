def sealed_area_ratio(sealed_area_m2: float, total_area_m2: float) -> float:
    """VSME Disclosure B5: Percentage of sealed area."""
    if total_area_m2 == 0:
        return 0.0
    return round((sealed_area_m2 / total_area_m2) * 100, 2)

def nature_oriented_area_ratio(nature_area_m2: float, total_area_m2: float) -> float:
    """VSME Disclosure B5: Percentage of nature-oriented area."""
    if total_area_m2 == 0:
        return 0.0
    return round((nature_area_m2 / total_area_m2) * 100, 2)
