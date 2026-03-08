"""
Export DVST output to JSON for the frontend.
Run after 04_export_for_tableau.py. Output: ../frontend/public/dvst_data.json
"""

import os
import json
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
FRONTEND_PUBLIC = os.path.join(BASE_DIR, "frontend", "public")
CLEANED = os.path.join(OUTPUT_DIR, "01_cleaned_data.csv")
PRED = os.path.join(OUTPUT_DIR, "02_predictions_2025.csv")


def main():
    if not os.path.exists(CLEANED):
        raise FileNotFoundError(f"Run 01_load_and_clean.py first. Expected: {CLEANED}")
    if not os.path.exists(PRED):
        raise FileNotFoundError(f"Run 03_predict.py first. Expected: {PRED}")
    df = pd.read_csv(CLEANED)
    df["Date"] = pd.to_datetime(df["Date"])
    pred = pd.read_csv(PRED)
    pred["Date"] = pd.to_datetime(pred["Date"]).dt.strftime("%Y-%m-%d")
    pred_out = pred.rename(columns={"Predicted_Revenue": "Revenue"})

    hist = df[["Date", "Year", "Month", "Product", "Category", "Region", "Revenue"]].copy()
    hist["Data_Type"] = "Historical"
    pred_export = pred_out[["Date", "Year", "Month", "Product", "Category", "Region", "Revenue"]].copy()
    pred_export["Data_Type"] = "Predicted"

    monthly_hist = df.groupby("Date")["Revenue"].sum().reset_index()
    monthly_hist["Date"] = monthly_hist["Date"].astype(str)
    monthly_pred = pred_out.groupby("Date")["Revenue"].sum().reset_index()
    monthly_pred["Date"] = monthly_pred["Date"].astype(str)

    rev_by_product = df.groupby("Product")["Revenue"].sum().sort_values(ascending=False)
    rev_by_category = df.groupby("Category")["Revenue"].sum().sort_values(ascending=False)
    rev_by_region = df.groupby("Region")["Revenue"].sum().sort_values(ascending=False)

    heatmap_data = df.pivot_table(values="Revenue", index="Month", columns="Year", aggfunc="sum")
    heatmap_data[2025] = pred_out.groupby("Month")["Revenue"].sum()
    heatmap_data = heatmap_data[sorted(heatmap_data.columns)].fillna(0)

    best_product = rev_by_product.idxmax() if len(rev_by_product) > 0 else ""
    best_region = rev_by_region.idxmax() if len(rev_by_region) > 0 else ""

    data = {
        "monthlyHistorical": monthly_hist.to_dict(orient="records"),
        "monthlyPredicted": monthly_pred.to_dict(orient="records"),
        "byProduct": rev_by_product.to_dict(),
        "byCategory": rev_by_category.to_dict(),
        "byRegion": rev_by_region.to_dict(),
        "heatmap": {
            "months": list(range(1, 13)),
            "years": list(heatmap_data.columns),
            "values": heatmap_data.values.tolist(),
        },
        "totalHistorical": float(df["Revenue"].sum()),
        "totalPredicted": float(pred_out["Revenue"].sum()),
        "bestProduct": best_product,
        "bestRegion": best_region,
    }

    os.makedirs(FRONTEND_PUBLIC, exist_ok=True)
    path = os.path.join(FRONTEND_PUBLIC, "dvst_data.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print(f"Exported: {path}")


if __name__ == "__main__":
    main()
