"""
DVST Project - Step 1: Load and Clean the Data
Loads FreshBite sales Excel, validates types, handles missing/duplicates,
adds Profit Margin %, saves cleaned CSV. Original file is never modified.
"""

import os
import pandas as pd

# Paths: data in dataset folder, output to output folder
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "dataset", "Dvst_dataset_FreshBite_Sales_Data_1.xlsx")
OUTPUT_PATH = os.path.join(BASE_DIR, "output", "01_cleaned_data.csv")


def main():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")
    print("Loading data from Excel...")
    df = pd.read_excel(DATA_PATH, sheet_name=0)

    print(f"Loaded {len(df)} rows, {len(df.columns)} columns")

    # Ensure correct dtypes
    numeric_cols = ["Year", "Month", "Units_Sold", "Price_Per_Unit", "Revenue", "COGS", "Gross_Profit"]
    for col in numeric_cols:
        if col in df.columns:
            if df[col].dtype == object:
                df[col] = pd.to_numeric(df[col], errors="coerce")

    if "Date" in df.columns:
        df["Date"] = pd.to_datetime(df["Date"], errors="coerce")

    # Check for missing values
    missing = df.isnull().sum()
    if missing.any():
        print("Missing values found:")
        print(missing[missing > 0])
        df = df.dropna()

    # Remove duplicates
    before = len(df)
    df = df.drop_duplicates()
    if len(df) < before:
        print(f"Removed {before - len(df)} duplicate rows")

    # Add Profit Margin % (Gross Profit / Revenue * 100)
    if "Revenue" in df.columns and "Gross_Profit" in df.columns:
        df["Profit_Margin_Pct"] = (df["Gross_Profit"] / df["Revenue"].replace(0, float("nan"))) * 100
        df["Profit_Margin_Pct"] = df["Profit_Margin_Pct"].round(2)

    # Save cleaned data
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    df.to_csv(OUTPUT_PATH, index=False, encoding="utf-8")
    print(f"Cleaned data saved to: {OUTPUT_PATH}")
    print(f"Final shape: {df.shape}")


if __name__ == "__main__":
    main()
