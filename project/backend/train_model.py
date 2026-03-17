import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import pickle

print("Loading dataset...")
try:
    df = pd.read_csv("dataset.csv")
    print("Dataset loaded completely.")
except FileNotFoundError:
    print("Error: dataset.csv not found!")
    exit()

print("Preparing features and labels...")
# Separate features and labels
X = df.drop("Career", axis=1)
y = df["Career"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("Training the Random Forest model...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

print("Testing the model...")
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Accuracy: {accuracy * 100:.2f}%")

print("Saving the model as model.pkl...")
with open("model.pkl", "wb") as file:
    pickle.dump(model, file)
print("Model created securely.")
