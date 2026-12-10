"""Copy PlantDoc images into folders named exactly like the PlantVillage classes.

Download PlantDoc first (GitHub: pratikkayal/PlantDoc-Dataset -> Code -> Download ZIP),
unzip it, then run:

    python prepare_plantdoc.py --src /content/plantdoc/PlantDoc-Dataset-master/train \
                               --dst /content/plantdoc_mapped/train
    python prepare_plantdoc.py --src /content/plantdoc/PlantDoc-Dataset-master/test \
                               --dst /content/plantdoc_mapped/test

IMPORTANT: PlantDoc folder names can differ slightly between downloads. The script
prints every source folder it could NOT map - add those to MAPPING below.
Run `ls <src>` first to see the real folder names.
"""
import argparse
import os
import shutil

from common import IMAGE_EXTS, normalize

# PlantDoc folder name -> PlantVillage class name
MAPPING = {
    "Apple Scab Leaf": "Apple___Apple_scab",
    "Apple rust leaf": "Apple___Cedar_apple_rust",
    "Apple leaf": "Apple___healthy",
    "Bell_pepper leaf spot": "Pepper,_bell___Bacterial_spot",
    "Bell_pepper leaf": "Pepper,_bell___healthy",
    "Blueberry leaf": "Blueberry___healthy",
    "Cherry leaf": "Cherry_(including_sour)___healthy",
    "Corn Gray leaf spot": "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
    "Corn leaf blight": "Corn_(maize)___Northern_Leaf_Blight",
    "Corn rust leaf": "Corn_(maize)___Common_rust_",
    "grape leaf black rot": "Grape___Black_rot",
    "grape leaf": "Grape___healthy",
    "Peach leaf": "Peach___healthy",
    "Potato leaf early blight": "Potato___Early_blight",
    "Potato leaf late blight": "Potato___Late_blight",
    "Raspberry leaf": "Raspberry___healthy",
    "Soyabean leaf": "Soybean___healthy",
    "Squash Powdery mildew leaf": "Squash___Powdery_mildew",
    "Strawberry leaf": "Strawberry___healthy",
    "Tomato Early blight leaf": "Tomato___Early_blight",
    "Tomato Septoria leaf spot": "Tomato___Septoria_leaf_spot",
    "Tomato leaf": "Tomato___healthy",
    "Tomato leaf bacterial spot": "Tomato___Bacterial_spot",
    "Tomato leaf late blight": "Tomato___Late_blight",
    "Tomato leaf mosaic virus": "Tomato___Tomato_mosaic_virus",
    "Tomato leaf yellow virus": "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato mold leaf": "Tomato___Leaf_Mold",
    "Tomato two spotted spider mites leaf": "Tomato___Spider_mites Two-spotted_spider_mite",
}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--src", required=True)
    p.add_argument("--dst", required=True)
    args = p.parse_args()

    lookup = {normalize(k): v for k, v in MAPPING.items()}
    copied, unmapped = 0, []
    for folder in sorted(os.listdir(args.src)):
        folder_path = os.path.join(args.src, folder)
        if not os.path.isdir(folder_path):
            continue
        target = lookup.get(normalize(folder))
        if not target:
            unmapped.append(folder)
            continue
        out_dir = os.path.join(args.dst, target)
        os.makedirs(out_dir, exist_ok=True)
        for fname in os.listdir(folder_path):
            if os.path.splitext(fname)[1].lower() in IMAGE_EXTS:
                shutil.copy2(os.path.join(folder_path, fname),
                             os.path.join(out_dir, fname))
                copied += 1
    print(f"Copied {copied} images into {args.dst}")
    if unmapped:
        print("NOT mapped (add to MAPPING if they matter):", unmapped)


if __name__ == "__main__":
    main()
