import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

os.makedirs("data", exist_ok=True)

ASSET_NAMES = ["HVAC", "Boiler", "Elevator", "Generator", "Plumbing", "Electrical", "Roof", "Lighting"]
NUM_SCHOOLS = 50

assets = []
asset_id_counter = 1
for school_num in range(1, NUM_SCHOOLS + 1):
    for _ in range(np.random.randint(5, 10)):
        assets.append({
            "asset_id": asset_id_counter,
            "asset_name": np.random.choice(ASSET_NAMES),
            "location": f"School {school_num}"
        })
        asset_id_counter += 1
assets_df = pd.DataFrame(assets)

work_orders = []
work_order_id_counter = 1
for asset in assets:
    for _ in range(np.random.randint(5, 15)):
        order_type = np.random.choice(["Preventive", "Reactive"], p=[0.6, 0.4])
        order_date = datetime(2023, 1, 1) + timedelta(days=np.random.randint(0, 730))
        cost = np.random.randint(100, 5000) if order_type=="Reactive" else np.random.randint(50, 500)
        downtime = np.random.randint(1, 24) if order_type=="Reactive" else np.random.randint(0, 4)
        work_orders.append({
            "work_order_id": work_order_id_counter,
            "asset_id": asset["asset_id"],
            "type": order_type,
            "date": order_date.strftime("%Y-%m-%d"),
            "cost": cost,
            "downtime_hours": downtime
        })
        work_order_id_counter += 1
work_orders_df = pd.DataFrame(work_orders)

assets_df.to_csv("data/osig_assets.csv", index=False)
work_orders_df.to_csv("data/osig_work_orders.csv", index=False)
