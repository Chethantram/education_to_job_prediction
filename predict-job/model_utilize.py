import pandas as pd
from xgboost import XGBClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
import joblib

def train_and_save():
    # Load dataset from CSV
    data = pd.read_csv("degree_job_data.csv")

    # Encoders
    degree_encoder = LabelEncoder()
    spec_encoder = LabelEncoder()
    job_encoder = LabelEncoder()

    data["degree"] = degree_encoder.fit_transform(data["degree"])
    data["specialization"] = spec_encoder.fit_transform(data["specialization"])
    data["job"] = job_encoder.fit_transform(data["job"])

    X = data[["degree", "cgpa", "specialization", "year_of_completion"]]
    y = data["job"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    model = XGBClassifier(eval_metric="mlogloss")
    model.fit(X_train, y_train)

    # Save model + encoders
    model.save_model("job_model.json")
    joblib.dump(degree_encoder, "degree_encoder.pkl")
    joblib.dump(spec_encoder, "spec_encoder.pkl")
    joblib.dump(job_encoder, "job_encoder.pkl")

if __name__ == "__main__":
    train_and_save()
