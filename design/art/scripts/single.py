"""Single lotuses and leaves on long stems, to plant one at a time, plus a lighter gold flower. Run where cut/ is."""
import numpy as np
from PIL import Image
from comp import flower, leaf
O = "D:/Code/shagun/design/art/looks/"
def tall(n, name, H, w=150):
    i = flower(n) if n[0] == "l" else leaf(n); i = i.crop(i.getchannel("A").point(lambda v: 255 * (v > 40)).getbbox()); i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    a = np.asarray(i).copy(); cut = i.height - 26; seg = a[cut - 60:cut]; out = np.zeros((H, w, 4), np.uint8); out[:cut] = a[:cut]
    y = cut; k = 0; col = lambda s: np.where(s[..., 3].max(0) > 120)[0]
    while y < H:  # the stem repeats, turned over each time so the joins meet
        s = seg[::-1] if k % 2 == 0 else seg; h = min(60, H - y); out[y:y + h] = s[:h]; y += h; k += 1
    Image.fromarray(out).save(f"{O}{name}.webp", quality=82, method=6, alpha_quality=80)
if __name__ == "__main__":
    for k, n in enumerate(["l3", "l5", "l1", "l4"], 1): tall(n, f"n-lotus-{k}", 760)
    for k, n in enumerate(["f1", "f5"], 1): tall(n, f"n-leaf-{k}", 700, 220)
    g = Image.open("cut/goldlotus.png").convert("RGBA").resize((1000, 1000), Image.LANCZOS); g.save(O + "n-gold.webp", quality=62, method=6, alpha_quality=50)
