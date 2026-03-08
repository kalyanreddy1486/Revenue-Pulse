"""
DVST Project - Step 4: Export for Tableau
Combines historical data (2015-2024) with 2025 predictions into one Excel file.
Adds Data_Type column: 'Historical' or 'Predicted'. Output: DVST_Final_Output.xlsx
"""

import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLEANED_PATH = os.path.join(BASE_DIR, "output", "01_cleaned_data.csv")
PRED_PATH = os.path.join(BASE_DIR, "output", "02_predictions_2025.csv")
FINAL_PATH = os.path.join(BASE_DIR, "output", "DVST_Final_Output.xlsx")


def main():
    if not os.path.exists(CLEANED_PATH):
        raise FileNotFoundError(f"Run 01_load_and_clean.py first. Expected: {CLEANED_PATH}")
    if not os.path.exists(PRED_PATH):
        raise FileNotFoundError(f"Run 03_predict.py first. Expected: {PRED_PATH}")
    print("Loading cleaned historical data...")
    hist = pd.read_csv(CLEANED_PATH)
    hist["Date"] = pd.to_datetime(hist["Date"])
    hist["Data_Type"] = "Historical"

    print("Loading 2025 predictions...")
    pred = pd.read_csv(PRED_PATH)
    pred["Date"] = pd.to_datetime(pred["Date"])

    # Align columns for union: historical has many cols; Tableau needs key ones for both
    # Keep same column set: Date, Year, Month, Product, Category, Region, Revenue, Data_Type
    hist_export = hist[["Date", "Year", "Month", "Product", "Category", "Region", "Revenue", "Data_Type"]].copy()

    pred_export = pred[["Date", "Year", "Month", "Product", "Category", "Region", "Predicted_Revenue"]].copy()
    pred_export = pred_export.rename(columns={"Predicted_Revenue": "Revenue"})
    pred_export["Data_Type"] = "Predicted"

    combined = pd.concat([hist_export, pred_export], ignore_index=True)
    combined = combined.sort_values(["Date", "Product", "Region"]).reset_index(drop=True)

    os.makedirs(os.path.dirname(FINAL_PATH), exist_ok=True)
    with pd.ExcelWriter(FINAL_PATH, engine="openpyxl") as writer:
        combined.to_excel(writer, sheet_name="DVST_Data", index=False)
        ws = writer.sheets["DVST_Data"]
        # Optional: green fill for Predicted rows (openpyxl)
        from openpyxl.styles import PatternFill
        green_fill = PatternFill(start_color="C6EFCE", end_color="C6EFCE", fill_type="solid")
        for row in range(2, len(combined) + 2):
            if ws.cell(row=row, column=8).value == "Predicted":
                for col in range(1, 9):
                    ws.cell(row=row, column=col).fill = green_fill

    print(f"Final output saved: {FINAL_PATH}")
    print(f"Total rows: {len(combined)} (Historical: {len(hist_export)}, Predicted: {len(pred_export)})")
    print("Step 4 complete. Open this file in Tableau to build the 5 dashboards.")


if __name__ == "__main__":
    main()
