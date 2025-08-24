# # feature_extractor.py

# import os
# import sys
# import pickle
# from tqdm import tqdm
# import numpy as np
# from numpy.linalg import norm
# import tensorflow as tf
# from tensorflow.keras.preprocessing import image
# from tensorflow.keras.layers import GlobalMaxPool2D
# from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input

# # --- Configuration ---
# IMAGE_FOLDER = 'images'
# FEATURE_FILE = 'Images_features.pkl'
# FILENAMES_FILE = 'filenames.pkl'
# TARGET_SIZE = (224, 224)

# # --- 1. Model Definition ---
# def create_feature_extraction_model():
#     """
#     Creates and returns the ResNet50 model for feature extraction,
#     pre-configured for this task.
#     """
#     base_model = ResNet50(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
#     base_model.trainable = False
    
#     model = tf.keras.Sequential([
#         base_model,
#         GlobalMaxPool2D()
#     ])
#     return model

# # --- 2. Data Loading and Preprocessing ---
# def get_image_paths(folder_path):
#     """Gets all valid image file paths from a folder."""
#     valid_extensions = {".jpg", ".jpeg", ".png"}
#     filenames = []
#     for file in os.listdir(folder_path):
#         if os.path.splitext(file)[1].lower() in valid_extensions:
#             filenames.append(os.path.join(folder_path, file))
#     return filenames

# def extract_features_in_batch(model, img_paths):
#     """
#     Extracts features from a list of image paths in batches for efficiency.
#     Handles potential errors with individual images.
#     """
#     all_features = []
#     valid_filenames = []
    
#     batch_size = 32 # Process 32 images at a time
#     for i in tqdm(range(0, len(img_paths), batch_size), desc="Extracting Features"):
#         batch_paths = img_paths[i:i + batch_size]
#         batch_images_processed = []
        
#         for img_path in batch_paths:
#             try:
#                 img = image.load_img(img_path, target_size=TARGET_SIZE)
#                 img_array = image.img_to_array(img)
#                 batch_images_processed.append(img_array)
#                 valid_filenames.append(img_path) # Only add filename if image loads
#             except Exception as e:
#                 print(f"\nWarning: Could not process file {img_path}. Skipping. Error: {e}")
        
#         if not batch_images_processed:
#             continue

#         # Create a numpy array of the batch and preprocess it for ResNet50
#         batch_array = np.array(batch_images_processed)
#         preprocessed_batch = preprocess_input(batch_array)
        
#         # Predict features for the entire batch
#         features = model.predict(preprocessed_batch, verbose=0)
        
#         # Normalize features and add to the list
#         norm_features = features / norm(features, axis=1, keepdims=True)
#         all_features.extend(norm_features)
        
#     return np.array(all_features), valid_filenames


# # --- Main Execution Logic ---
# if __name__ == "__main__":
#     # Check if the image folder exists
#     if not os.path.exists(IMAGE_FOLDER):
#         print(f"Error: The directory '{IMAGE_FOLDER}' was not found.")
#         print("Please create it and place your images inside.")
#         sys.exit(1)

#     print("1. Loading feature extraction model...")
#     model = create_feature_extraction_model()

#     print(f"2. Finding images in '{IMAGE_FOLDER}' folder...")
#     filenames = get_image_paths(IMAGE_FOLDER)
#     if not filenames:
#         print(f"Error: No images found in the '{IMAGE_FOLDER}' directory.")
#         sys.exit(1)
#     print(f"   Found {len(filenames)} images.")

#     print("3. Extracting and normalizing features (this may take a while)...")
#     image_features, valid_filenames = extract_features_in_batch(model, filenames)

#     print("4. Saving features and filenames...")
#     try:
#         with open(FEATURE_FILE, 'wb') as f:
#             pickle.dump(image_features, f)
#         with open(FILENAMES_FILE, 'wb') as f:
#             pickle.dump(valid_filenames, f)
#         print(f"\nSuccess! Data saved to '{FEATURE_FILE}' and '{FILENAMES_FILE}'.")
#     except Exception as e:
#         print(f"Error: Failed to save pickle files. Reason: {e}")
#         sys.exit(1)
import os
import numpy as np
import pickle as pkl
import tensorflow as tf
from tensorflow.keras.applications.vgg16 import VGG16, preprocess_input
from tensorflow.keras.preprocessing import image

# ==============================================================
# ✅ IMAGE FOLDER PATH (absolute is safer than relative)
# Change this to your actual images folder path
# ==============================================================
IMAGE_FOLDER = os.path.join(os.path.dirname(__file__), "images")

# ==============================================================
# ✅ Feature Extractor Model
# ==============================================================
model = VGG16(weights="imagenet", include_top=False, pooling="avg")

# ==============================================================
# ✅ Helper: Get all valid image paths
# ==============================================================
def get_image_paths(folder_path):
    valid_extensions = {".jpg", ".jpeg", ".png"}
    filenames = []
    print(f"\n📂 Looking for images in: {folder_path}\n")

    if not os.path.exists(folder_path):
        print("❌ ERROR: Folder does not exist:", folder_path)
        return []

    for file in os.listdir(folder_path):
        ext = os.path.splitext(file)[1].lower()
        print(f"🔎 Checking file: {file}")
        if ext in valid_extensions:
            full_path = os.path.join(folder_path, file)
            filenames.append(full_path)
            print(f"   ✅ Accepted: {file}")
        else:
            print(f"   ⚠️ Skipped (invalid extension): {file}")

    return filenames

# ==============================================================
# ✅ Helper: Extract feature vector for one image
# ==============================================================
def extract_features(img_path):
    try:
        img = image.load_img(img_path, target_size=(224, 224))
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = preprocess_input(img_array)

        features = model.predict(img_array, verbose=0)
        return features.flatten()
    except Exception as e:
        print(f"❌ Error loading {img_path}: {e}")
        return None

# ==============================================================
# ✅ Main Script
# ==============================================================
def main():
    image_paths = get_image_paths(IMAGE_FOLDER)

    if not image_paths:
        print("\n❌ ERROR: No images found in the folder.")
        return

    features = []
    valid_filenames = []

    print("\n🚀 Extracting features...\n")
    for path in image_paths:
        f = extract_features(path)
        if f is not None:
            features.append(f)
            valid_filenames.append(os.path.basename(path))
            print(f"   ✅ Features extracted: {os.path.basename(path)}")
        else:
            print(f"   ❌ Skipped: {os.path.basename(path)}")

    if features:
        features = np.array(features)
        with open("features.pkl", "wb") as f:
            pkl.dump(features, f)
        with open("filenames.pkl", "wb") as f:
            pkl.dump(valid_filenames, f)

        print(f"\n🎉 DONE! Extracted features for {len(valid_filenames)} images.")
    else:
        print("\n❌ ERROR: No valid images could be processed.")

if __name__ == "__main__":
    main()
