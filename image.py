from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

img = Image.open("image.png").convert("L")
img = ImageEnhance.Contrast(img).enhance(2.2)
img = ImageEnhance.Brightness(img).enhance(0.8)

# Añadir grano
arr = np.array(img, dtype=np.float32)
noise = np.random.normal(0, 30, arr.shape)
arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
img = Image.fromarray(arr)
img.save("output.jpg", quality=85)