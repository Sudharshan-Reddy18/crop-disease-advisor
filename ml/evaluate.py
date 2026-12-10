"""Evaluate a trained model on ANY folder of images arranged as
<folder>/<class name>/<image files>   (e.g. PlantDoc test images, or your own photos).

Usage:
    python evaluate.py --model crop_model.keras --classes class_names.json \
                       --data /content/real_photos/test

Prints overall accuracy, per-class accuracy and the 10 most common mistakes.
Use it before and after fine-tuning to show the improvement in your report.
"""
import argparse
import collections

import numpy as np
import tensorflow as tf

from common import collect_images, load_class_names, make_dataset


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--classes", required=True)
    p.add_argument("--data", required=True)
    args = p.parse_args()

    class_names = load_class_names(args.classes)
    model = tf.keras.models.load_model(args.model)
    paths, labels = collect_images(args.data, class_names)
    if not paths:
        raise SystemExit("No images found. Check folder names match the class names.")

    ds = make_dataset(paths, labels, len(class_names))
    probs = model.predict(ds)
    pred = probs.argmax(axis=1)
    y = np.array(labels)

    print(f"\nImages: {len(y)}")
    print(f"Overall accuracy: {(pred == y).mean():.3f}\n")

    print("Per-class accuracy:")
    for i in sorted(set(labels)):
        mask = y == i
        print(f"  {class_names[i]:<60} {(pred[mask] == i).mean():.2f}  ({mask.sum()} images)")

    mistakes = collections.Counter(
        (class_names[t], class_names[q]) for t, q in zip(y, pred) if t != q)
    print("\nMost common mistakes (true -> predicted):")
    for (t, q), c in mistakes.most_common(10):
        print(f"  {c:>3}  {t}  ->  {q}")


if __name__ == "__main__":
    main()
