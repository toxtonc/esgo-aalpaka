import openpyxl

file_path = r"c:\Users\hack-ai-thon\Desktop\esgo\data\VSME-Digital-Template-1.2.0.xlsx"
try:
    wb = openpyxl.load_workbook(file_path, data_only=True)
    ranges = []
    
    # Different versions of openpyxl handle definedNames differently
    # Usually wb.defined_names.definedName is a list of DefinedName objects
    if hasattr(wb, 'defined_names'):
        for name, defn in wb.defined_names.items():
            ranges.append(defn.name)
            
    print(f"Total named ranges found: {len(ranges)}")
    
    # Print them all so we can parse them
    for name in sorted(ranges):
        print(name)
            
except Exception as e:
    import traceback
    print(f"Error: {e}")
    traceback.print_exc()
