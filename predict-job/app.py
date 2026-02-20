from fastapi import FastAPI
from pydantic import BaseModel
import xgboost as xgb
import pandas as pd
import joblib
import numpy as np
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# add cors middleware to allow requests from frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_methods=["*"],
    allow_headers=["*"],
)



# Load model and encoders
base_dir = Path(__file__).resolve().parent

model = xgb.XGBClassifier()
model.load_model(str(base_dir / "job_model.json"))

degree_encoder = joblib.load(base_dir / "degree_encoder.pkl")
spec_encoder = joblib.load(base_dir / "spec_encoder.pkl")
job_encoder = joblib.load(base_dir / "job_encoder.pkl")

# Input schema
class EducationInput(BaseModel):
    degree: str
    specialization: str
    cgpa: float
    year_of_completion: int

@app.post("/predict-job")
def predict_job(data: EducationInput):
    try:
        # Encode inputs
        degree_encoded = degree_encoder.transform([data.degree])[0]
        spec_encoded = spec_encoder.transform([data.specialization])[0]

        input_data = pd.DataFrame([{
            "degree": degree_encoded,
            "cgpa": data.cgpa,
            "specialization": spec_encoded,
            "year_of_completion": data.year_of_completion
        }])

        # Predict probabilities
        probs = model.predict_proba(input_data)[0]
        print('probs:', probs)

        # Sort jobs by probability
        top_indices = np.argsort(probs)[::-1][:5]  # top 5
        print("top_indices",top_indices)
        # print(job_encoder.inverse_transform([int(i)])[0] for i in top_indices)
        top_jobs = [
            {
                "job": job_encoder.inverse_transform([int(i)])[0],
                
                # Cast numpy scalar -> Python float for JSON encoding
                "confidence": round(float(probs[int(i)]) * 100, 2),
            }
            for i in top_indices
        ]

        # Best prediction
        predicted_job = top_jobs[0]["job"]
        accuracy_score = float(top_jobs[0]["confidence"])

        return {
            "input": data.dict(),
            "predicted_job": predicted_job,
            "accuracy_score": accuracy_score,
            "top_5_jobs": top_jobs
        }
    except ValueError:
        return {"error": "Degree or Specialization not found in training data."}
