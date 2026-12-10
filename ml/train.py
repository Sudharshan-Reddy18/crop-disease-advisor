"""Train the crop-disease classifier (MobileNetV2 transfer learning).

Colab usage:
    !pip -q install scikit-learn matplotlib
    !python train.py --data "/content/data/plantvillage dataset/color" \
                     --out /content/drive/MyDrive/crop_project

Outputs in --out: crop_model.keras, class_names.json, metrics.json,
                  confusion_matrix.png, training_curves.png,
                  classification_report.txt
"""
import argparse
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

from common import (IMG_SIZE, collect_images, list_class_folders, make_dataset,
                    save_class_names)


def build_model(num_classes):
    augment = tf.keras.Sequential([
        tf.keras.layers.RandomFlip("horizontal_and_vertical"),
        tf.keras.layers.RandomRotation(0.2),
        tf.keras.layers.RandomZoom(0.2),
        tf.keras.layers.RandomBrightness(0.2, value_range=(0, 255)),
        tf.keras.layers.RandomContrast(0.2),
    ], name="augmentation")

    base = tf.keras.applications.MobileNetV2(
        input_shape=(IMG_SIZE, IMG_SIZE, 3), include_top=False, weights="imagenet")
    base.trainable = False

    inputs = tf.keras.Input(shape=(IMG_SIZE, IMG_SIZE, 3), name="raw_pixels_0_255")
    x = augment(inputs)  # only active during training
    x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
    x = base(x, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.3)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)
    return tf.keras.Model(inputs, outputs), base


def plot_curves(h1, h2, path):
    acc = h1.history["accuracy"] + h2.history["accuracy"]
    val = h1.history["val_accuracy"] + h2.history["val_accuracy"]
    loss = h1.history["loss"] + h2.history["loss"]
    vloss = h1.history["val_loss"] + h2.history["val_loss"]
    fig, ax = plt.subplots(1, 2, figsize=(12, 4))
    ax[0].plot(acc, label="train")
    ax[0].plot(val, label="validation")
    ax[0].axvline(len(h1.history["accuracy"]) - 1, ls="--", c="grey")
    ax[0].set_title("Accuracy")
    ax[0].legend()
    ax[1].plot(loss, label="train")
    ax[1].plot(vloss, label="validation")
    ax[1].axvline(len(h1.history["loss"]) - 1, ls="--", c="grey")
    ax[1].set_title("Loss")
    ax[1].legend()
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_confusion(cm, class_names, path):
    fig, ax = plt.subplots(figsize=(16, 14))
    im = ax.imshow(cm, cmap="Greens")
    ax.set_xticks(range(len(class_names)))
    ax.set_yticks(range(len(class_names)))
    short = [c.replace("___", " - ")[:28] for c in class_names]
    ax.set_xticklabels(short, rotation=90, fontsize=7)
    ax.set_yticklabels(short, fontsize=7)
    ax.set_xlabel("Predicted")
    ax.set_ylabel("True")
    ax.set_title("Confusion matrix (test set)")
    fig.colorbar(im)
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", required=True,
                   help="folder with one subfolder per class (PlantVillage 'color')")
    p.add_argument("--out", default="outputs")
    p.add_argument("--epochs1", type=int, default=5, help="epochs with the base frozen")
    p.add_argument("--epochs2", type=int, default=10, help="epochs fine-tuning the base")
    p.add_argument("--max-per-class", type=int, default=0,
                   help="debug: limit images per class (0 = use all)")
    args = p.parse_args()
    os.makedirs(args.out, exist_ok=True)

    class_names = list_class_folders(args.data)
    print(f"Found {len(class_names)} classes")
    save_class_names(class_names, os.path.join(args.out, "class_names.json"))

    paths, labels = collect_images(args.data, class_names)
    if args.max_per_class:
        keep, counts = [], {}
        for i, y in enumerate(labels):
            counts[y] = counts.get(y, 0) + 1
            if counts[y] <= args.max_per_class:
                keep.append(i)
        paths = [paths[i] for i in keep]
        labels = [labels[i] for i in keep]
    print(f"Total images: {len(paths)}")

    # Fixed, stratified 70 / 15 / 15 split (identical on every run)
    tr_p, tmp_p, tr_y, tmp_y = train_test_split(
        paths, labels, test_size=0.30, stratify=labels, random_state=42)
    va_p, te_p, va_y, te_y = train_test_split(
        tmp_p, tmp_y, test_size=0.50, stratify=tmp_y, random_state=42)
    print(f"train={len(tr_p)} val={len(va_p)} test={len(te_p)}")

    n = len(class_names)
    train_ds = make_dataset(tr_p, tr_y, n, training=True)
    val_ds = make_dataset(va_p, va_y, n)
    test_ds = make_dataset(te_p, te_y, n)

    model, base = build_model(n)
    ckpt = tf.keras.callbacks.ModelCheckpoint(
        os.path.join(args.out, "best.keras"), save_best_only=True,
        monitor="val_accuracy")

    # Stage 1: train only the new classification head
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-3),
                  loss="categorical_crossentropy", metrics=["accuracy"])
    h1 = model.fit(train_ds, validation_data=val_ds, epochs=args.epochs1,
                   callbacks=[ckpt])

    # Stage 2: unfreeze the last 30 layers of MobileNetV2 and fine-tune gently
    base.trainable = True
    for layer in base.layers[:-30]:
        layer.trainable = False
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-5),
                  loss="categorical_crossentropy", metrics=["accuracy"])
    h2 = model.fit(
        train_ds, validation_data=val_ds, epochs=args.epochs2,
        callbacks=[ckpt, tf.keras.callbacks.EarlyStopping(
            patience=3, restore_best_weights=True)])

    # Evaluate on the untouched test split
    test_loss, test_acc = model.evaluate(test_ds)
    y_true = np.array(te_y)
    y_pred = np.argmax(model.predict(test_ds), axis=1)
    report = classification_report(y_true, y_pred, labels=list(range(n)),
                                   target_names=class_names, digits=3)
    print(report)
    with open(os.path.join(args.out, "classification_report.txt"), "w") as f:
        f.write(report)
    cm = confusion_matrix(y_true, y_pred, labels=list(range(n)))
    plot_confusion(cm, class_names, os.path.join(args.out, "confusion_matrix.png"))
    plot_curves(h1, h2, os.path.join(args.out, "training_curves.png"))

    # Most-confused pairs (useful for the report)
    off = cm.copy()
    np.fill_diagonal(off, 0)
    top = np.dstack(np.unravel_index(np.argsort(-off.ravel())[:5], off.shape))[0]
    confused = [{"true": class_names[i], "predicted": class_names[j],
                 "count": int(off[i, j])} for i, j in top if off[i, j] > 0]

    model.save(os.path.join(args.out, "crop_model.keras"))
    with open(os.path.join(args.out, "metrics.json"), "w") as f:
        json.dump({"test_accuracy": float(test_acc), "test_loss": float(test_loss),
                   "num_classes": n, "train_images": len(tr_p),
                   "val_images": len(va_p), "test_images": len(te_p),
                   "most_confused": confused}, f, indent=2)
    print(f"\nDone. Test accuracy: {test_acc:.4f}. Files saved in {args.out}")


if __name__ == "__main__":
    main()
