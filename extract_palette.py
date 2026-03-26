from PIL import Image
from collections import Counter

def extract_colors(image_path, num_colors=10):
    try:
        img = Image.open(image_path)
        img = img.convert("RGBA")
        img = img.resize((100, 100), resample=0)
        
        # Use simple getdata
        pixels = list(img.getdata())
        # extract RGB
        pixels = [p[:3] for p in pixels]
        
        counts = Counter(pixels)
        common = counts.most_common(num_colors)
        
        print("ESTRATTI I SEGUENTI COLORI DALLA PALETTE:")
        # most_common gives a list of (element, count) tuples
        for color_tuple, count in common:
            r, g, b = color_tuple
            hex_color = f"#{r:02x}{g:02x}{b:02x}"
            print(f"- {hex_color} (Occorrenze: {count})")
            
    except Exception as e:
        print(f"Error: {e}")

extract_colors("palette.jpeg")
