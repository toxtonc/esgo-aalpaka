def gender_pay_gap(avg_gross_hourly_male: float, avg_gross_hourly_female: float) -> float:
    """VSME paragraph 195. Percentage gap."""
    if avg_gross_hourly_male == 0:
        return 0.0
    # Formula ensures gap is correct. EFRAG calculates it as (Male - Female) / Male
    return round(((avg_gross_hourly_male - avg_gross_hourly_female) / avg_gross_hourly_male) * 100, 2)

def accident_rate(num_accidents: int, total_hours_worked: int) -> float:
    """VSME paragraph 185. Rate per 200,000 hours."""
    if total_hours_worked == 0:
        return 0.0
    return round((num_accidents / total_hours_worked) * 200_000, 2)

def employee_turnover_rate(employees_left: int, avg_employees: float) -> float:
    """VSME paragraph 183."""
    if avg_employees == 0:
        return 0.0
    return round((employees_left / avg_employees) * 100, 2)

def collective_bargaining_coverage(covered_employees: int, total_employees: int) -> float:
    """VSME Disclosure B11: Percentage of employees covered by collective bargaining."""
    if total_employees == 0:
        return 0.0
    return round((covered_employees / total_employees) * 100, 2)

def average_training_hours(total_training_hours: float, total_employees: int) -> float:
    """VSME Disclosure B10: Average training hours per employee."""
    if total_employees == 0:
        return 0.0
    return round(total_training_hours / total_employees, 2)

def adequate_wage_coverage(employees_with_adequate_wage: int, total_employees: int) -> float:
    """VSME Disclosure B10: Percentage of employees with an adequate wage."""
    if total_employees == 0:
        return 0.0
    return round((employees_with_adequate_wage / total_employees) * 100, 2)
