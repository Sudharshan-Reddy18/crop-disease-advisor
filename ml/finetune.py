"""Fine-tune the trained model on real-world photos (e.g. mapped PlantDoc images).

To avoid "forgetting" the clean PlantVillage data, a random sample of PlantVillage
images is mixed in (replay).

Usage:
    python finetune.py --model crop_model.keras --classes class_names.json \
        --real /content/plantdoc_mapped/train \
        --replay "/content/data/plantvillage dataset/color" \
        --out finetuned_model.keras

Then compare, on images the model never trained on:
    python evaluate.py --model crop_model.keras      --classes class_names.json --data <real/test>
    python evaluate.py --model finetuned_model.keras --classes class_names.json --data <real/test>
"""
import argparse
import random

import tensorflow as tf

from common import collect_images, load_class_names, make_dataset


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--classes", required=True)
    p.add_argument("--real", required=True, help="folder of real-world photos (class subfolders)")
    p.add_argument("--replay", required=True, help="PlantVillage 'color' folder")
    p.add_argument("--replay-ratio", type=float, default=2.0,
                   help="PlantVillage images per real image (default 2)")
    p.add_argument("--epochs", type=int, default=5)
    p.add_argument("--lr", type=float, default=1e-5)
    p.add_argument("--out", default="finetuned_model.keras")
    args = p.parse_args()

    random.seed(42)
    class_names = load_class_names(args.classes)
    n = len(class_names)

    real_p, real_y = collect_images(args.real, class_names)
    if not real_p:
        raise SystemExit("No real images found - run prepare_plantdoc.py first.")
    rep_p, rep_y = collect_images(args.replay, class_names)
    k = min(len(rep_p), int(len(real_p) * args.replay_ratio))
    idx = random.sample(range(len(rep_p)), k)

    paths = real_p + [rep_p[i] for i in idx]
    labels = real_y + [rep_y[i] for i in idx]
    print(f"Fine-tuning on {len(real_p)} real + {k} replay images")

    # hold out 10% for a quick validation signal
    combined = list(zip(paths, labels))
    random.shuffle(combined)
    split = int(len(combined) * 0.9)
    train, val = combined[:split], combined[split:]
    train_ds = make_dataset([a for a, _ in train], [b for _, b in train], n, training=True)
    val_ds = make_dataset([a for a, _ in val], [b for _, b in val], n)

    model = tf.keras.models.load_model(args.model)
    model.compile(optimizer=tf.keras.optimizers.Adam(args.lr),
                  loss="categorical_crossentropy", metrics=["accuracy"])
    model.fit(train_ds, validation_data=val_ds, epochs=args.epochs,
              callbacks=[tf.keras.callbacks.EarlyStopping(
                  patience=2, restore_best_weights=True)])
    model.save(args.out)
    print("Saved", args.out)


if __name__ == "__main__":
    main()
