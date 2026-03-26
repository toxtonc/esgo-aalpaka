import openpyxl
import os

def fill_template(data: dict, template_path: str, output_path: str):
    """Fills the EFRAG XLSX named ranges with computed values."""
    try:
        wb = openpyxl.load_workbook(template_path)
        for name, value in data.items():
            if name in wb.defined_names:
                dest = wb.defined_names[name].destinations
                for sheet_name, coord in dest:
                    ws = wb[sheet_name]
                    ws[coord] = value
                    
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        wb.save(output_path)
        return True
    except Exception as e:
        print(f"Error filling template: {e}")
        return False
