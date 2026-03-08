"""
Open all DVST chart images in your default image viewer.
Run from project root: python src/show_charts.py
"""

import os
import sys
import subprocess

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHARTS_DIR = os.path.join(BASE_DIR, "output", "charts")

CHART_FILES = [
    "01_revenue_by_year.png",
    "02_revenue_by_category.png",
    "03_revenue_by_region.png",
    "04_top_products.png",
    "05_seasonal_trend.png",
    "06_2025_monthly_predicted.png",
    "07_historical_plus_2025.png",
    "08_2025_by_product.png",
]


def main():
    if not os.path.isdir(CHARTS_DIR):
        print("Charts folder not found. Run first: python src/run_report.py")
        sys.exit(1)

    for name in CHART_FILES:
        path = os.path.join(CHARTS_DIR, name)
        if os.path.isfile(path):
            if sys.platform == "win32":
                os.startfile(path)
            elif sys.platform == "darwin":
                subprocess.run(["open", path], check=False)
            else:
                subprocess.run(["xdg-open", path], check=False)
            print(f"Opened: {name}")
        else:
            print(f"Missing: {name}")

    print("\nAll charts opened in your default image viewer.")


if __name__ == "__main__":
    main()
