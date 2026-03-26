def fuel_to_mwh(volume_liters: float, density_kg_per_liter: float, ncv_tj_per_gg: float) -> float:
    """VSME paragraphs 86-89. Convert fuel volume to MWh."""
    mass_tonnes = (volume_liters * density_kg_per_liter) / 1000
    tj = mass_tonnes * ncv_tj_per_gg / 1000
    mwh = tj * 277.78
    return round(mwh, 2)
