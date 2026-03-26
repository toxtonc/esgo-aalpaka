from docling.document_converter import DocumentConverter

converter = DocumentConverter()

def parse_document(file_path: str) -> dict:
    """Parse any supported document with Docling. Returns structured content."""
    result = converter.convert(file_path)
    doc = result.document

    full_text = doc.export_to_markdown()

    tables = []
    # Fetch tables gracefully depending on Docling version
    if hasattr(doc, 'tables'):
        for table in doc.tables:
            if hasattr(table, 'export_to_dataframe'):
                tables.append(table.export_to_dataframe())

    return {
        "text": full_text,
        "tables": tables,
        "metadata": {
            "num_pages": len(doc.pages) if hasattr(doc, 'pages') else None,
        }
    }
