"""
DVST Project - Step 2: Explore and Analyze the Data (EDA)
Analyzes revenue by year, category, region; top products; seasonal and monthly trends.
Saves summary stats and trend charts to output folder.
"""

import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_PATH = os.path.join(BASE_DIR, "output", "01_cleaned_data.csv")
CHARTS_DIR = os.path.join(BASE_DIR, "output", "charts")


def main():
    if not os.path.exists(INPUT_PATH):
        raise FileNotFoundError(f"Run 01_load_and_clean.py first. Expected: {INPUT_PATH}")
    print("Loading cleaned data...")
    df = pd.read_csv(INPUT_PATH)
    df["Date"] = pd.to_datetime(df["Date"])

    os.makedirs(CHARTS_DIR, exist_ok=True)

    # 1) Total Revenue by Year
    rev_by_year = df.groupby("Year")["Revenue"].sum()
    print("\n--- Total Revenue by Year ---")
    print(rev_by_year.to_string())

    # 2) Revenue by Category
    rev_by_cat = df.groupby("Category")["Revenue"].sum().sort_values(ascending=False)
    print("\n--- Revenue by Category ---")
    print(rev_by_cat.to_string())

    # 3) Revenue by Region
    rev_by_region = df.groupby("Region")["Revenue"].sum().sort_values(ascending=False)
    print("\n--- Revenue by Region ---")
    print(rev_by_region.to_string())

    # 4) Top Products
    rev_by_product = df.groupby("Product")["Revenue"].sum().sort_values(ascending=False)
    print("\n--- Top Products by Revenue ---")
    print(rev_by_product.to_string())

    # 5) Seasonal: average revenue by month name
    month_order = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    if "Month_Name" in df.columns:
        seasonal = df.groupby("Month_Name")["Revenue"].mean().reindex(month_order)
        print("\n--- Average Revenue by Month (Seasonal) ---")
        print(seasonal.to_string())

    # 6) Monthly trend (revenue by date)
    monthly = df.groupby("Date")["Revenue"].sum()
    print("\n--- Monthly Revenue (first/last) ---")
    print(monthly.head(3).to_string())
    print("...")
    print(monthly.tail(3).to_string())

    # Save charts if matplotlib available
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt

        fig, axes = plt.subplots(2, 2, figsize=(12, 10))

        rev_by_year.plot(kind="bar", ax=axes[0, 0], color="steelblue")
        axes[0, 0].set_title("Total Revenue by Year")
        axes[0, 0].tick_params(axis="x", rotation=45)

        rev_by_cat.plot(kind="barh", ax=axes[0, 1], color="coral")
        axes[0, 1].set_title("Revenue by Category")

        rev_by_region.plot(kind="bar", ax=axes[1, 0], color="seagreen")
        axes[1, 0].set_title("Revenue by Region")
        axes[1, 0].tick_params(axis="x", rotation=45)

        rev_by_product.plot(kind="barh", ax=axes[1, 1], color="mediumpurple")
        axes[1, 1].set_title("Revenue by Product")

        plt.tight_layout()
        plt.savefig(os.path.join(CHARTS_DIR, "02_eda_summary.png"), dpi=120, bbox_inches="tight")
        plt.close()
        print(f"\nCharts saved to: {CHARTS_DIR}")
    except ImportError:
        print("\nMatplotlib not installed; skipping chart export.")

    print("\nEDA complete.")


if __name__ == "__main__":
    main()
