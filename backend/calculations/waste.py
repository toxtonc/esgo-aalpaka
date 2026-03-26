def total_waste(hazardous_tons: float, non_hazardous_tons: float) -> float:
    """VSME Disclosure B7: Total Waste Generated."""
    return round(hazardous_tons + non_hazardous_tons, 2)

def waste_diverted_ratio(diverted_tons: float, total_waste_tons: float) -> float:
    """VSME Disclosure B7: Percentage of waste diverted (recycled/reused)."""
    if total_waste_tons == 0:
        return 0.0
    return round((diverted_tons / total_waste_tons) * 100, 2)

def waste_disposed_ratio(disposed_tons: float, total_waste_tons: float) -> float:
    """VSME Disclosure B7: Percentage of waste disposed (landfill/incineration)."""
    if total_waste_tons == 0:
        return 0.0
    return round((disposed_tons / total_waste_tons) * 100, 2)
