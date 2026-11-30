import asyncio
import os
from PIL import Image
import winocr

async def run():
    img_path = os.path.join(os.path.dirname(__file__), "app", "test_ocr.png")
    img = Image.open(img_path).convert("RGBA")
    print(f"Loaded image: {img.size}")
    try:
        # Note: lang must match an installed Language tag on Windows like 'en-US' or 'en-GB'
        print("Calling winocr.recognize_pil...")
        res = await asyncio.wait_for(winocr.recognize_pil(img, lang="en-US"), timeout=10.0)
        print("Recognized successfully!")
        lines = [line.text for line in res.lines]
        print("Lines:", lines)
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(run())
