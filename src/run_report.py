"""
DVST Project - Run pipeline and generate report with charts and tables.
Uses image files (not base64) so graphs open reliably in the browser.
Output: output/charts/*.png and output/DVST_Report.html
"""

import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
CHARTS_DIR = os.path.join(OUTPUT_DIR, "charts")
CLEANED_PATH = os.path.join(OUTPUT_DIR, "01_cleaned_data.csv")
PRED_PATH = os.path.join(OUTPUT_DIR, "02_predictions_2025.csv")
REPORT_HTML = os.path.join(OUTPUT_DIR, "DVST_Report.html")

os.makedirs(CHARTS_DIR, exist_ok=True)


def main():
    print("Loading data...")
    df = pd.read_csv(CLEANED_PATH)
    df["Date"] = pd.to_datetime(df["Date"])
    pred = pd.read_csv(PRED_PATH)
    pred["Date"] = pd.to_datetime(pred["Date"])

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    month_names = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ]

    rev_by_year = df.groupby("Year")["Revenue"].sum().reset_index()
    rev_by_year["Revenue_Cr"] = (rev_by_year["Revenue"] / 1e7).round(2)

    rev_by_cat = df.groupby("Category")["Revenue"].sum().sort_values(ascending=False).reset_index()
    rev_by_cat["Revenue_Cr"] = (rev_by_cat["Revenue"] / 1e7).round(2)

    rev_by_region = df.groupby("Region")["Revenue"].sum().sort_values(ascending=False).reset_index()
    rev_by_region["Revenue_Cr"] = (rev_by_region["Revenue"] / 1e7).round(2)

    top_products = df.groupby("Product")["Revenue"].sum().sort_values(ascending=False).reset_index()
    top_products["Revenue_Cr"] = (top_products["Revenue"] / 1e7).round(2)

    pred_monthly = pred.groupby("Month")["Predicted_Revenue"].sum().reset_index()
    pred_monthly["Month_Name"] = pred_monthly["Month"].map(lambda x: month_names[x - 1])
    pred_monthly["Revenue_Cr"] = (pred_monthly["Predicted_Revenue"] / 1e7).round(2)

    pred_by_product = pred.groupby("Product")["Predicted_Revenue"].sum().sort_values(ascending=False).reset_index()
    pred_by_product["Revenue_Cr"] = (pred_by_product["Predicted_Revenue"] / 1e7).round(2)

    # ----- Chart 1 -----
    fig1, ax1 = plt.subplots(figsize=(9, 4))
    ax1.bar(rev_by_year["Year"].astype(str), rev_by_year["Revenue"] / 1e7, color="steelblue", edgecolor="navy")
    ax1.set_xlabel("Year")
    ax1.set_ylabel("Revenue (₹ Crore)")
    ax1.set_title("Total Revenue by Year (Historical)")
    ax1.tick_params(axis="x", rotation=45)
    plt.tight_layout()
    path1 = os.path.join(CHARTS_DIR, "01_revenue_by_year.png")
    plt.savefig(path1, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 2 -----
    fig2, ax2 = plt.subplots(figsize=(8, 4))
    ax2.barh(rev_by_cat["Category"], rev_by_cat["Revenue"] / 1e7, color="coral", edgecolor="darkred")
    ax2.set_xlabel("Revenue (₹ Crore)")
    ax2.set_title("Revenue by Category")
    plt.tight_layout()
    path2 = os.path.join(CHARTS_DIR, "02_revenue_by_category.png")
    plt.savefig(path2, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 3 -----
    fig3, ax3 = plt.subplots(figsize=(7, 4))
    ax3.bar(rev_by_region["Region"], rev_by_region["Revenue"] / 1e7, color="seagreen", edgecolor="darkgreen")
    ax3.set_xlabel("Region")
    ax3.set_ylabel("Revenue (₹ Crore)")
    ax3.set_title("Revenue by Region")
    plt.tight_layout()
    path3 = os.path.join(CHARTS_DIR, "03_revenue_by_region.png")
    plt.savefig(path3, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 4 -----
    fig4, ax4 = plt.subplots(figsize=(9, 5))
    ax4.barh(top_products["Product"], top_products["Revenue"] / 1e7, color="mediumpurple", edgecolor="indigo")
    ax4.set_xlabel("Revenue (₹ Crore)")
    ax4.set_title("Top Products by Revenue (Historical)")
    plt.tight_layout()
    path4 = os.path.join(CHARTS_DIR, "04_top_products.png")
    plt.savefig(path4, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 5 -----
    month_order = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    seasonal = df.groupby("Month_Name")["Revenue"].mean().reindex(month_order)
    fig5, ax5 = plt.subplots(figsize=(10, 4))
    ax5.plot(range(1, 13), seasonal.values / 1e5, "o-", color="darkorange", linewidth=2, markersize=8)
    ax5.set_xticks(range(1, 13))
    ax5.set_xticklabels(month_names)
    ax5.set_xlabel("Month")
    ax5.set_ylabel("Avg Revenue (₹ Lakh)")
    ax5.set_title("Seasonal Trend — Average Monthly Revenue")
    ax5.grid(True, alpha=0.3)
    plt.tight_layout()
    path5 = os.path.join(CHARTS_DIR, "05_seasonal_trend.png")
    plt.savefig(path5, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 6 -----
    fig6, ax6 = plt.subplots(figsize=(10, 4))
    ax6.bar(pred_monthly["Month_Name"], pred_monthly["Predicted_Revenue"] / 1e7, color="green", alpha=0.7, edgecolor="darkgreen")
    ax6.set_xlabel("Month")
    ax6.set_ylabel("Predicted Revenue (₹ Crore)")
    ax6.set_title("2025 Predicted Revenue by Month")
    plt.tight_layout()
    path6 = os.path.join(CHARTS_DIR, "06_2025_monthly_predicted.png")
    plt.savefig(path6, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 7 -----
    hist_monthly = df.groupby("Date")["Revenue"].sum()
    pred_monthly_agg = pred.groupby("Date")["Predicted_Revenue"].sum()
    fig7, ax7 = plt.subplots(figsize=(12, 5))
    ax7.plot(hist_monthly.index, hist_monthly.values / 1e7, label="Historical", color="steelblue", linewidth=1.5)
    ax7.plot(pred_monthly_agg.index, pred_monthly_agg.values / 1e7, label="2025 Predicted", color="green", linewidth=2, linestyle="--")
    ax7.set_xlabel("Date")
    ax7.set_ylabel("Revenue (₹ Crore)")
    ax7.set_title("Revenue Trend: Historical (2015–2024) + 2025 Predictions")
    ax7.legend()
    ax7.grid(True, alpha=0.3)
    plt.tight_layout()
    path7 = os.path.join(CHARTS_DIR, "07_historical_plus_2025.png")
    plt.savefig(path7, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- Chart 8 -----
    fig8, ax8 = plt.subplots(figsize=(9, 5))
    ax8.barh(pred_by_product["Product"], pred_by_product["Predicted_Revenue"] / 1e7, color="teal", alpha=0.8, edgecolor="darkcyan")
    ax8.set_xlabel("Predicted Revenue (₹ Crore)")
    ax8.set_title("2025 Predicted Revenue by Product")
    plt.tight_layout()
    path8 = os.path.join(CHARTS_DIR, "08_2025_by_product.png")
    plt.savefig(path8, dpi=120, bbox_inches="tight")
    plt.close()

    # ----- HTML: use relative paths to charts (same folder as report is output/, so charts/ is output/charts/) -----
    # When you open DVST_Report.html from output/, the path "charts/01_..." resolves to output/charts/01_...
    html = f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DVST Project — FreshBite Sales Report</title>
  <style>
    body {{ font-family: Segoe UI, Arial, sans-serif; margin: 24px; background: #f5f5f5; }}
    h1 {{ color: #1a5276; }}
    h2 {{ color: #2874a6; margin-top: 32px; border-bottom: 2px solid #2874a6; padding-bottom: 6px; }}
    .chart {{ margin: 20px 0; }}
    .chart img {{ max-width: 100%; height: auto; box-shadow: 0 2px 8px rgba(0,0,0,0.15); border-radius: 8px; display: block; }}
    table {{ border-collapse: collapse; width: 100%; margin: 12px 0; background: white; box-shadow: 0 2px 6px rgba(0,0,0,0.1); border-radius: 6px; overflow: hidden; }}
    th, td {{ padding: 10px 14px; text-align: left; border-bottom: 1px solid #ddd; }}
    th {{ background: #2874a6; color: white; }}
    tr:hover {{ background: #f0f8ff; }}
    .summary {{ background: #e8f4f8; padding: 16px; border-radius: 8px; margin: 16px 0; }}
    .open-hint {{ background: #fff3cd; padding: 12px; border-radius: 6px; margin-bottom: 20px; }}
  </style>
</head>
<body>
  <div class="open-hint"><strong>Tip:</strong> If graphs don't show, open this file from the folder: <code>output\\DVST_Report.html</code> (double-click it in File Explorer), or run <code>python src/show_charts.py</code> to open all graphs in your image viewer.</div>
  <h1>DVST Project — FreshBite Foods</h1>
  <p>Sales Analysis & 2025 Predictions</p>

  <h2>1. Revenue by Year (Historical)</h2>
  <div class="chart"><img src="charts/01_revenue_by_year.png" alt="Revenue by Year" width="800" /></div>
  <table>
    <thead><tr><th>Year</th><th>Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{int(r.Year)}</td><td>{r.Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in rev_by_year.iterrows())}
    </tbody>
  </table>

  <h2>2. Revenue by Category</h2>
  <div class="chart"><img src="charts/02_revenue_by_category.png" alt="Revenue by Category" width="700" /></div>
  <table>
    <thead><tr><th>Category</th><th>Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{r.Category}</td><td>{r.Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in rev_by_cat.iterrows())}
    </tbody>
  </table>

  <h2>3. Revenue by Region</h2>
  <div class="chart"><img src="charts/03_revenue_by_region.png" alt="Revenue by Region" width="600" /></div>
  <table>
    <thead><tr><th>Region</th><th>Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{r.Region}</td><td>{r.Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in rev_by_region.iterrows())}
    </tbody>
  </table>

  <h2>4. Top Products by Revenue (Historical)</h2>
  <div class="chart"><img src="charts/04_top_products.png" alt="Top Products" width="800" /></div>
  <table>
    <thead><tr><th>Product</th><th>Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{r.Product}</td><td>{r.Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in top_products.iterrows())}
    </tbody>
  </table>

  <h2>5. Seasonal Trend (Avg Monthly Revenue)</h2>
  <div class="chart"><img src="charts/05_seasonal_trend.png" alt="Seasonal Trend" width="900" /></div>

  <h2>6. 2025 Predicted Revenue by Month</h2>
  <div class="chart"><img src="charts/06_2025_monthly_predicted.png" alt="2025 Monthly Predictions" width="900" /></div>
  <table>
    <thead><tr><th>Month</th><th>Predicted Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{r.Month_Name}</td><td>{r.Predicted_Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in pred_monthly.iterrows())}
    </tbody>
  </table>

  <h2>7. Revenue Trend: Historical + 2025 Predictions</h2>
  <div class="chart"><img src="charts/07_historical_plus_2025.png" alt="Historical + 2025" width="950" /></div>

  <h2>8. 2025 Predicted Revenue by Product</h2>
  <div class="chart"><img src="charts/08_2025_by_product.png" alt="2025 by Product" width="800" /></div>
  <table>
    <thead><tr><th>Product</th><th>Predicted Revenue (₹)</th><th>Revenue (₹ Crore)</th></tr></thead>
    <tbody>
      {"".join(f'<tr><td>{r.Product}</td><td>{r.Predicted_Revenue:,.0f}</td><td>{r.Revenue_Cr:,.2f}</td></tr>' for _, r in pred_by_product.iterrows())}
    </tbody>
  </table>

  <div class="summary">
    <strong>Summary</strong><br>
    Historical: 4,800 rows (2015–2024) | 2025 predicted: 480 rows. Charts in <code>output/charts/</code>
  </div>
</body>
</html>
"""
    with open(REPORT_HTML, "w", encoding="utf-8") as f:
        f.write(html)

    print(f"Charts saved to: {CHARTS_DIR}")
    print(f"Report saved to: {REPORT_HTML}")
    print("\nTo see the graphs:")
    print("  1. Open this file in File Explorer and double-click: output\\DVST_Report.html")
    print("  2. Or run: python src/show_charts.py  (opens each chart in your image viewer)")


if __name__ == "__main__":
    main()
