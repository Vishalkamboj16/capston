# import pickle
# import numpy as np
# import tensorflow as tf
# from numpy.linalg import norm
# from tensorflow.keras.preprocessing import image
# from tensorflow.keras.layers import GlobalMaxPool2D
# from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
# from sklearn.neighbors import NearestNeighbors
# from flask import Flask, request, jsonify
# from flask_cors import CORS
# import os

# # --- Flask App Initialization ---
# app = Flask(__name__)
# CORS(app) # Enable Cross-Origin Resource Sharing

# # --- Load Pre-computed Data and Model ---
# # This part runs only once when the server starts
# print("Loading model and data... This may take a moment.")
# try:
#     # Load the pre-computed feature vectors and filenames
#     feature_list = np.array(pickle.load(open('Images_features.pkl', 'rb')))
#     filenames = pickle.load(open('filenames.pkl', 'rb'))

#     # Load the feature extraction model
#     base_model = ResNet50(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
#     base_model.trainable = False
#     model = tf.keras.Sequential([
#         base_model,
#         GlobalMaxPool2D()
#     ])
#     print("Model and data loaded successfully.")
# except FileNotFoundError:
#     print("\nERROR: Pickle files not found. Please run feature_extractor.py first.\n")
#     exit()
# except Exception as e:
#     print(f"An error occurred during loading: {e}")
#     exit()

# # Configure Nearest Neighbors model
# neighbors = NearestNeighbors(n_neighbors=6, algorithm='brute', metric='euclidean')
# neighbors.fit(feature_list)


# # --- API Helper Functions ---
# def extract_features_from_image(img_path, model):
#     """Extracts and normalizes features from an image file."""
#     img = image.load_img(img_path, target_size=(224, 224))
#     img_array = image.img_to_array(img)
#     expanded_img_array = np.expand_dims(img_array, axis=0)
#     preprocessed_img = preprocess_input(expanded_img_array)
#     result = model.predict(preprocessed_img).flatten()
#     normalized_result = result / norm(result)
#     return normalized_result

# # --- API Routes ---
# @app.route('/recommend', methods=['POST'])
# def recommend():
#     """
#     API endpoint to get image recommendations.
#     Accepts a POST request with an 'image' file.
#     """
#     if 'image' not in request.files:
#         return jsonify({'error': 'No image file provided'}), 400

#     file = request.files['image']
#     temp_path = "temp_uploaded_image.jpg"
#     file.save(temp_path)

#     try:
#         features = extract_features_from_image(temp_path, model)
#         distances, indices = neighbors.kneighbors([features])
        
#         # Skip the first one (query image itself)
#         recommended_indices = indices[0][1:6]
#         recommended_files = [filenames[i] for i in recommended_indices]

#         # ✅ Return full URLs instead of just filenames
#         recommendations_urls = [
#             f"http://127.0.0.1:5001/images/{os.path.basename(f)}"
#             for f in recommended_files
#         ]
        
#         return jsonify({'recommendations': recommendations_urls})

#     except Exception as e:
#         return jsonify({'error': f'An error occurred: {str(e)}'}), 500
#     finally:
#         if os.path.exists(temp_path):
#             os.remove(temp_path)


# # --- Serve Images ---
# @app.route('/images/<filename>')
# def serve_image(filename):
#     """ Serves images from the 'images' directory. """
#     return app.send_from_directory('images', filename)


# # --- Main Execution ---
# if __name__ == '__main__':
#     # ✅ Ensure static folder is set correctly
#     app.static_folder = 'images'
#     app.static_url_path = '/images'
    
#     app.run(port=5001, debug=True)
import pickle
import numpy as np
import tensorflow as tf
from numpy.linalg import norm
from tensorflow.keras.preprocessing import image
from tensorflow.keras.layers import GlobalMaxPool2D
from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
from sklearn.neighbors import NearestNeighbors
from flask import Flask, request, jsonify
from flask_cors import CORS
import os, uuid

# --- Flask App Initialization ---
app = Flask(__name__, static_folder="images", static_url_path="/images")
CORS(app)

# --- Load Pre-computed Data and Model ---
print("Loading model and data... This may take a moment.")
try:
    feature_list = np.array(pickle.load(open('Images_features.pkl', 'rb')))
    filenames = pickle.load(open('filenames.pkl', 'rb'))

    base_model = ResNet50(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
    base_model.trainable = False
    model = tf.keras.Sequential([base_model, GlobalMaxPool2D()])
    print("Model and data loaded successfully.")
except FileNotFoundError:
    print("\nERROR: Pickle files not found. Please run feature_extractor.py first.\n")
    exit()
except Exception as e:
    print(f"An error occurred during loading: {e}")
    exit()

# Configure Nearest Neighbors
neighbors = NearestNeighbors(n_neighbors=6, algorithm='brute', metric='euclidean')
neighbors.fit(feature_list)

# --- Helper ---
def extract_features_from_image(img_path, model):
    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    expanded_img_array = np.expand_dims(img_array, axis=0)
    preprocessed_img = preprocess_input(expanded_img_array)
    result = model.predict(preprocessed_img, verbose=0).flatten()
    return result / norm(result)

# --- API ---
@app.route('/recommend', methods=['POST'])
def recommend():
    # ✅ FIX: Changed 'image' to 'file' to match the React frontend request
    if 'file' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400

    # ✅ FIX: Changed 'image' to 'file' to match the React frontend request
    file = request.files['file']
    
    # Using a unique filename to prevent race conditions if multiple users upload at once
    temp_path = f"temp_{uuid.uuid4().hex}.jpg"
    file.save(temp_path)

    try:
        features = extract_features_from_image(temp_path, model)
        distances, indices = neighbors.kneighbors([features])
        
        # We get 6 neighbors, the first is the image itself, so we skip it.
        recommended_indices = indices[0][1:6]
        recommended_files = [os.path.basename(filenames[i]) for i in recommended_indices]

        # Note: Your React code already constructs the full URL, so just returning filenames is correct.
        # This keeps the backend focused on providing data, not presentation URLs.
        return jsonify({'recommendations': recommended_files})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        # Clean up the temporary file
        if os.path.exists(temp_path):
            os.remove(temp_path)

# --- Main ---
if __name__ == '__main__':
    app.run(port=5001, debug=True)