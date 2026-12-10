"""Shared helpers for training, fine-tuning and evaluation.

Run the scripts in Google Colab / a Kaggle notebook (GPU) or locally.
"""
import json
import os
import re

import tensorflow as tf

IMG_SIZE = 224
BATCH_SIZE = 32
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
AUTOTUNE = tf.data.AUTOTUNE


def normalize(name: str) -> str:
    """'Tomato___Late_blight' and 'tomato late blight' -> the same key."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def list_class_folders(data_dir: str):
    return sorted(
        d for d in os.listdir(data_dir)
        if os.path.isdir(os.path.join(data_dir, d)) and not d.startswith(".")
    )


def collect_images(data_dir: str, class_names):
    """Return (paths, labels). Folders are matched to class_names by normalized
    name, so slightly different folder spellings still work."""
    index = {normalize(c): i for i, c in enumerate(class_names)}
    paths, labels, skipped = [], [], []
    for folder in list_class_folders(data_dir):
        key = normalize(folder)
        if key not in index:
            skipped.append(folder)
            continue
        folder_path = os.path.join(data_dir, folder)
        for fname in os.listdir(folder_path):
            if os.path.splitext(fname)[1].lower() in IMAGE_EXTS:
                paths.append(os.path.join(folder_path, fname))
                labels.append(index[key])
    if skipped:
        print(f"[warn] folders not matching any class (ignored): {skipped}")
    return paths, labels


def make_dataset(paths, labels, num_classes, training=False, batch_size=BATCH_SIZE):
    """Build a tf.data pipeline. Pixels stay in 0-255 (the model normalizes inside)."""
    ds = tf.data.Dataset.from_tensor_slices((paths, labels))

    def load(path, label):
        raw = tf.io.read_file(path)
        img = tf.io.decode_image(raw, channels=3, expand_animations=False)
        img = tf.image.resize(img, (IMG_SIZE, IMG_SIZE))
        img.set_shape([IMG_SIZE, IMG_SIZE, 3])
        return img, tf.one_hot(label, num_classes)

    if training:
        ds = ds.shuffle(min(len(paths), 10000), reshuffle_each_iteration=True)
    ds = ds.map(load, num_parallel_calls=AUTOTUNE)
    return ds.batch(batch_size).prefetch(AUTOTUNE)


def save_class_names(class_names, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(class_names, f, indent=2)


def load_class_names(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)
