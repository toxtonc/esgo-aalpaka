def scope1_emissions(fuel_volume_m3: float, ncv_tj_per_m3: float, ef_tco2_per_tj: float) -> float:
    """VSME paragraph 104-105. Scope 1 from fuel combustion."""
    return round(fuel_volume_m3 * ncv_tj_per_m3 * ef_tco2_per_tj, 2)

def scope2_emissions(kwh: float, grid_ef_gco2_per_kwh: float) -> float:
    """VSME paragraph 108. Location-based Scope 2."""
    return round(kwh * grid_ef_gco2_per_kwh / 1_000_000, 2)

def ghg_intensity(total_ghg_tco2: float, turnover_eur: float) -> float:
    """VSME paragraph 31. GHG intensity = total GHG / turnover."""
    if turnover_eur == 0:
        return 0.0
    return round(total_ghg_tco2 / turnover_eur, 8)

def scope3_category_emissions(activity_data: float, emission_factor: float) -> float:
    """VSME Disclosure C2: Generic calculation for Scope 3 categories."""
    return round(activity_data * emission_factor, 2)

def total_ghg_emissions(scope1: float, scope2: float, scope3: float = 0.0) -> float:
    """VSME Disclosures B3/C2: Total GHG sum."""
    return round(scope1 + scope2 + scope3, 2)
