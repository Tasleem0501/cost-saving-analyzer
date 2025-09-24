from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


import pandas as pd

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


assets_df = pd.read_csv("data/osig_assets.csv")
work_orders_df = pd.read_csv("data/osig_work_orders.csv")

@app.get("/assets")
def get_assets():
    return assets_df.to_dict(orient="records")

@app.get("/work_orders")
def get_work_orders():
    return work_orders_df.to_dict(orient="records")

@app.get("/roi")
def get_roi():
    pm_cost = work_orders_df[work_orders_df["type"]=="Preventive"]["cost"].sum()
    rm_cost = work_orders_df[work_orders_df["type"]=="Reactive"]["cost"].sum()
    roi_percent = ((rm_cost - pm_cost) / pm_cost * 100) if pm_cost else 0
    
    return {
        "PM_cost": f"${pm_cost:,.0f}",
        "RM_cost": f"${rm_cost:,.0f}",
        "ROI_percent": f"{roi_percent:.2f}%"
    }
