import tensorflow as tf
from tensorflow.keras.applications import ResNet50
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, Lambda
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
import numpy as np
import os
import json
import random
import pickle
from tqdm import tqdm

# --- MODIFIED SECTION 1: Updated Configuration ---
# This section is now configured to use your custom image folder and JSON file.
IMAGE_DIR = 'my_images'  # The folder containing YOUR custom images
JSON_FILE = 'train.json' # YOUR custom train.json file

EMBEDDING_DIM = 128
MARGIN = 0.5
BATCH_SIZE = 4  # Using a smaller batch size is safer for small datasets
EPOCHS = 30     # Increased epochs because the dataset is small, allowing it to learn more
TARGET_SIZE = (224, 224)
# ----------------------------------------------------

# --- 1. Dataset Preparation ---
def create_training_pairs(json_file, image_dir):
    """Parses the outfit data to create pairs of (jewelry, compatible_clothing)."""
    print("Parsing your custom JSON to create training pairs...")
    try:
        with open(json_file, 'r') as f:
            outfits = json.load(f)
    except FileNotFoundError:
        print(f"FATAL ERROR: The file '{json_file}' was not found.")
        print("Please create this file and define your outfits as discussed.")
        exit() # Exit the script if the JSON file isn't there.

    all_pairs = []
    for outfit in tqdm(outfits, desc="Processing Outfits"):
        anchor_items = [] # Renamed from jewelry_items for clarity
        positive_items = [] # Renamed from clothing_items for clarity

        for item in outfit['items']:
            category = item['categoryid']
            item_id = item['item_id']
            
            # --- MODIFIED SECTION 2: Updated Category IDs ---
            # These now match the custom IDs we defined for your dataset.
            # '200' is the anchor (e.g., jewelry you upload).
            # The rest are the items you want to be recommended.
            anchor_category_ids = {'200'}
            positive_category_ids = {'101', '102', '103', '104', '105'}
            # ----------------------------------------------------

            if category in anchor_category_ids:
                anchor_items.append(item_id)
            elif category in positive_category_ids:
                positive_items.append(item_id)

        # Create a positive pair for every anchor-positive combo in the outfit
        for a_id in anchor_items:
            for p_id in positive_items:
                a_path = os.path.join(image_dir, f"{a_id}.jpg")
                p_path = os.path.join(image_dir, f"{p_id}.jpg")
                if os.path.exists(a_path) and os.path.exists(p_path):
                    all_pairs.append((a_path, p_path))
                else:
                    print(f"Warning: Could not find image for pair ({a_path}, {p_path}). Skipping.")
    
    if not all_pairs:
        print("\nFATAL ERROR: Created 0 training pairs.")
        print("Please check your 'train.json' file, category IDs, and image filenames.")
        exit()

    print(f"Created {len(all_pairs)} positive (anchor, positive) pairs from your data.")
    return all_pairs

def get_image(path):
    """Loads and preprocesses an image from a file path."""
    try:
        img = tf.io.read_file(path)
        img = tf.image.decode_jpeg(img, channels=3)
        img = tf.image.resize(img, TARGET_SIZE)
        img = tf.keras.applications.resnet50.preprocess_input(img)
        return img
    except tf.errors.NotFoundError:
        print(f"Error: Image file not found at path: {path}")
        return None


def create_triplets(anchor_path, positive_path, all_positive_paths):
    """Creates a triplet (Anchor, Positive, Negative) for training."""
    anchor_img = get_image(anchor_path)
    positive_img = get_image(positive_path)
    
    if anchor_img is None or positive_img is None:
        return None

    # Find a random clothing item that is NOT the positive one
    negative_path = random.choice(all_positive_paths)
    while negative_path == positive_path:
         negative_path = random.choice(all_positive_paths)
    negative_img = get_image(negative_path)
    
    if negative_img is None:
        return None

    return (anchor_img, positive_img, negative_img)

def create_dataset_generator(pairs, all_positive_paths):
    """A generator function to feed data to TensorFlow."""
    def generator():
        random.shuffle(pairs)
        for anchor_path, positive_path in pairs:
            triplet = create_triplets(anchor_path, positive_path, all_positive_paths)
            if triplet:
                yield triplet
    return generator

# --- 2. Model Architecture (No changes needed here) ---
def create_embedding_model(embedding_dim):
    """Creates the base model that converts an image to a style vector."""
    base_model = ResNet50(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
    base_model.trainable = False

    inputs = tf.keras.Input(shape=(224, 224, 3))
    x = base_model(inputs, training=False)
    x = GlobalAveragePooling2D()(x)
    x = Dense(embedding_dim, activation=None)(x)
    x = Lambda(lambda t: tf.math.l2_normalize(t, axis=1))(x)
    model = Model(inputs, x, name="embedding_model")
    return model

# --- 3. Triplet Loss Function (No changes needed here) ---
def triplet_loss(y_true, y_pred, margin=MARGIN):
    """The core loss function for metric learning."""
    anchor, positive, negative = y_pred[:, 0:EMBEDDING_DIM], y_pred[:, EMBEDDING_DIM:2*EMBEDDING_DIM], y_pred[:, 2*EMBEDDING_DIM:]
    pos_dist = tf.reduce_sum(tf.square(anchor - positive), axis=1)
    neg_dist = tf.reduce_sum(tf.square(anchor - negative), axis=1)
    basic_loss = pos_dist - neg_dist + margin
    loss = tf.maximum(basic_loss, 0.0)
    return tf.reduce_mean(loss)

# --- 4. Training ---
if __name__ == "__main__":
    # Prepare the dataset
    positive_pairs = create_training_pairs(JSON_FILE, IMAGE_DIR)
    all_positive_paths = list(set([pair[1] for pair in positive_pairs]))
    
    dataset_generator = create_dataset_generator(positive_pairs, all_positive_paths)
    
    # Create the TensorFlow Dataset
    train_dataset = tf.data.Dataset.from_generator(
        dataset_generator,
        output_signature=(
            tf.TensorSpec(shape=(224, 224, 3), dtype=tf.float32),
            tf.TensorSpec(shape=(224, 224, 3), dtype=tf.float32),
            tf.TensorSpec(shape=(224, 224, 3), dtype=tf.float32)
        )
    ).batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)

    # Build the Siamese model structure
    embedding_model = create_embedding_model(EMBEDDING_DIM)
    
    input_anchor = tf.keras.Input(shape=(224, 224, 3), name="anchor")
    input_positive = tf.keras.Input(shape=(224, 224, 3), name="positive")
    input_negative = tf.keras.Input(shape=(224, 224, 3), name="negative")

    embedding_anchor = embedding_model(input_anchor)
    embedding_positive = embedding_model(input_positive)
    embedding_negative = embedding_model(input_negative)
    
    output = tf.keras.layers.concatenate([embedding_anchor, embedding_positive, embedding_negative], axis=1)

    siamese_model = Model(
        inputs=[input_anchor, input_positive, input_negative],
        outputs=output
    )
    
    siamese_model.compile(optimizer=Adam(learning_rate=0.0001), loss=triplet_loss)
    
    print("\nStarting model training on your custom data...")
    # Calculate steps per epoch safely
    steps = max(1, len(positive_pairs) // BATCH_SIZE)
    siamese_model.fit(train_dataset, epochs=EPOCHS, steps_per_epoch=steps)
    
    print("\nTraining complete. Saving the embedding model.")
    embedding_model.save('style_embedding_model.h5')

    # --- 5. Create the search index for clothing ---
    print("\nGenerating feature embeddings for all your clothing/accessory items...")
    clothing_features = []
    clothing_filenames = []
    
    # Use the `all_positive_paths` we already collected
    for clothing_path in tqdm(all_positive_paths, desc="Creating Clothing Index"):
        img = get_image(clothing_path)
        if img is not None:
            img = np.expand_dims(img, axis=0)
            feature = embedding_model.predict(img, verbose=0)[0]
            clothing_features.append(feature)
            clothing_filenames.append(clothing_path)
            
    print("Saving clothing features and filenames...")
    with open('clothing_features.pkl', 'wb') as f:
        pickle.dump(np.array(clothing_features), f)
        
    with open('clothing_filenames.pkl', 'wb') as f:
        pickle.dump(clothing_filenames, f)
        
    print("\nAll done! You can now run app.py.")