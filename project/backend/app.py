from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import os

app = Flask(__name__)
# Enable CORS for all routes so the frontend can communicate with the backend
CORS(app)

# The exact list of features expected by the model (derived from dataset.csv)
FEATURE_COLUMNS = [
    "Python", "Java", "HTML/CSS", "JavaScript", "Machine Learning", 
    "Data Analysis", "UI/UX Design", "Cybersecurity", "Problem Solving", 
    "Communication", "Artificial Intelligence", "Web Development", 
    "Design", "Security", "Research", "Business", "Mathematics"
]

# Attempt to load the trained model
MODEL_PATH = "model.pkl"
try:
    with open(MODEL_PATH, "rb") as file:
        model = pickle.load(file)
    print("Model loaded successfully.")
except FileNotFoundError:
    print(f"Error: {MODEL_PATH} not found. Please run train_model.py first.")
    model = None

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({"error": "Machine learning model not loaded."}), 500

    data = request.json
    
    if not data or ('skills' not in data and 'interests' not in data):
        return jsonify({"error": "Invalid input data. Please provide skills and interests."}), 400

    # Extract user selections
    user_skills = data.get('skills', [])
    user_interests = data.get('interests', [])
    combined_features = set(user_skills + user_interests)

    # Initialize a binary array with 0s for all features
    input_array = np.zeros(len(FEATURE_COLUMNS), dtype=int)

    # Set 1 for the corresponding index if the feature was selected by the user
    for idx, feature in enumerate(FEATURE_COLUMNS):
        if feature in combined_features:
            input_array[idx] = 1

    # Reshape the array for prediction (1 sample, 17 features)
    input_features = input_array.reshape(1, -1)

    try:
        # Predict the career
        predicted_career = model.predict(input_features)[0]

        # Calculate prediction confidence
        # predict_proba returns an array of probabilities for each class
        probabilities = model.predict_proba(input_features)[0]
        max_probability = max(probabilities)
        confidence_percentage = int(max_probability * 100)

        return jsonify({
            "career": predicted_career,
            "confidence": confidence_percentage
        })

    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

if __name__ == '__main__':
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)
