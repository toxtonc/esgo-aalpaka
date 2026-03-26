import re

def clean_extracted_text(text: str) -> str:
    """Removes common noise from extracted PDF text to improve AI accuracy."""
    if not text:
        return ""

    # 1. Remove repetitive headers/footers (common in corporate reports)
    # We look for lines that appear multiple times or page numbers
    lines = text.split('\n')
    cleaned_lines = []
    
    # Simple page number removal: "Page 1 of 10", "1/10", "Pagem 1"
    page_patterns = [
        r"(?i)Page\s*\d+\s*(of\s*\d+)?",
        r"\d+\s*/\s*\d+",
        r"(?i)Pagina\s*\d+",
    ]
    
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
            
        # Skip lines that are just numbers (likely noise or page IDs)
        if stripped.isdigit() and len(stripped) < 4:
            continue
            
        is_page_num = False
        for pattern in page_patterns:
            if re.fullmatch(pattern, stripped):
                is_page_num = True
                break
        
        if not is_page_num:
            cleaned_lines.append(stripped)

    # 2. Collapse multiple spaces and newlines
    joined = "\n".join(cleaned_lines)
    joined = re.sub(r' +', ' ', joined)
    joined = re.sub(r'\n{3,}', '\n\n', joined)

    return joined
