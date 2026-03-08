"""
DVST Project — Run full pipeline and show LIVE dashboard.
Professional, clean design. Close window to exit.
"""

import os
import pandas as pd
import numpy as np

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Juice=blue, Snacks=orange, Dairy=green, Beverage=purple, Bakery=red
CATEGORY_COLORS = {
    "Juice": "#1E90FF",
    "Snacks": "#FF8C00",
    "Dairy": "#228B22",
    "Beverage": "#9370DB",
    "Bakery": "#DC143C",
}

# India boundary (lon, lat) - simplified polygon
INDIA_OUTLINE = np.array([
    [68.1, 6.8], [68.2, 23.7], [72.0, 34.0], [78.0, 32.5], [88.0, 28.0],
    [97.4, 28.0], [97.3, 21.0], [93.0, 10.5], [79.7, 8.2], [77.5, 9.5],
    [72.0, 15.0], [68.1, 23.0], [68.1, 6.8]
])
REGION_POSITIONS = {"North": (78, 30), "South": (77, 12), "East": (92, 24), "West": (72, 22)}


def run_pipeline():
    import importlib.util
    for step, name in [
        ("01_load_and_clean", "Load & clean"),
        ("03_predict", "Train & predict"),
        ("04_export_for_tableau", "Export for Tableau"),
    ]:
        path = os.path.join(BASE_DIR, "src", step + ".py")
        if not os.path.isfile(path):
            continue
        print(f"Running: {name}...")
        spec = importlib.util.spec_from_file_location(step, path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        mod.main()
    print("Pipeline done.\n")


def load_data():
    cleaned = os.path.join(OUTPUT_DIR, "01_cleaned_data.csv")
    pred = os.path.join(OUTPUT_DIR, "02_predictions_2025.csv")
    if not os.path.isfile(cleaned) or not os.path.isfile(pred):
        run_pipeline()
    df = pd.read_csv(cleaned)
    df["Date"] = pd.to_datetime(df["Date"])
    pred_df = pd.read_csv(pred)
    pred_df["Date"] = pd.to_datetime(pred_df["Date"])
    return df, pred_df


def show_live_dashboard(df, pred_df):
    import matplotlib
    matplotlib.use("TkAgg")
    import matplotlib.pyplot as plt
    from matplotlib.gridspec import GridSpec
    from matplotlib.patches import FancyBboxPatch, Polygon
    from matplotlib.colors import Normalize

    plt.style.use("dark_background")

    # Precompute
    hist_monthly = df.groupby("Date")["Revenue"].sum()
    pred_monthly = pred_df.groupby("Date")["Predicted_Revenue"].sum()
    total_hist = df["Revenue"].sum()
    total_pred = pred_df["Predicted_Revenue"].sum()
    best_product = df.groupby("Product")["Revenue"].sum().idxmax()
    best_product_rev = df.groupby("Product")["Revenue"].sum().max()
    best_region = df.groupby("Region")["Revenue"].sum().idxmax()
    best_region_rev = df.groupby("Region")["Revenue"].sum().max()
    peak_date = hist_monthly.idxmax()
    peak_val = hist_monthly.max() / 1e7

    rev_product = df.groupby("Product")["Revenue"].sum().sort_values(ascending=True)
    product_to_cat = df.set_index("Product")["Category"].drop_duplicates()
    product_colors = [CATEGORY_COLORS.get(product_to_cat.get(p, "Juice"), "#888") for p in rev_product.index]

    rev_category = df.groupby("Category")["Revenue"].sum().sort_values(ascending=True)
    rev_region = df.groupby("Region")["Revenue"].sum().sort_values(ascending=True)

    df["Month"] = df["Date"].dt.month
    heatmap_data = df.pivot_table(values="Revenue", index="Month", columns="Year", aggfunc="sum")
    heatmap_data[2025] = pred_df.groupby("Month")["Predicted_Revenue"].sum()
    heatmap_data = heatmap_data[sorted(heatmap_data.columns)].sort_index()

    cat_share = df.groupby("Category")["Revenue"].sum().sort_values(ascending=False)
    total_revenue = cat_share.sum()

    # ---- Layout: 3 rows, 2 cols for bottom - more space, less clutter ----
    fig = plt.figure(figsize=(20, 14))
    gs = GridSpec(3, 2, figure=fig, hspace=0.5, wspace=0.4, left=0.07, right=0.93, top=0.88, bottom=0.08)

    # ---- KPI strip (compact) ----
    kpi_data = [
        ("Total (2015-24)", f"₹{total_hist/1e7:.0f} Cr", "#00BFFF"),
        ("2025 Pred.", f"₹{total_pred/1e7:.0f} Cr", "#00FF7F"),
        ("Top Product", best_product, "#9370DB"),
        ("Top Region", best_region, "#FF8C00"),
    ]
    for i, (title, value, color) in enumerate(kpi_data):
        ax = fig.add_axes([0.07 + i * 0.23, 0.92, 0.21, 0.04])
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.axis("off")
        rect = FancyBboxPatch((0, 0), 1, 1, boxstyle="round,pad=0.01", facecolor=color, alpha=0.2, edgecolor=color, linewidth=1.5)
        ax.add_patch(rect)
        ax.text(0.5, 0.55, title, ha="center", va="center", fontsize=9, color="white")
        ax.text(0.5, 0.2, value, ha="center", va="center", fontsize=10, fontweight="bold", color="white")

    fig.suptitle("FreshBite Foods — Sales Dashboard", fontsize=16, fontweight="bold", y=0.97, color="white")

    # ---- Row 0: Line chart full width ----
    ax_line = fig.add_subplot(gs[0, :])
    x_hist, y_hist = hist_monthly.index, hist_monthly.values / 1e7
    x_pred, y_pred = pred_monthly.index, pred_monthly.values / 1e7

    ax_line.fill_between(x_hist, y_hist, alpha=0.25, color="#00BFFF")
    ax_line.plot(x_hist, y_hist, color="#00BFFF", linewidth=2.5, label="Historical", solid_capstyle="round")
    ax_line.plot(x_pred, y_pred, color="#00FF7F", linewidth=2.5, linestyle="--", label="2025 Predicted")
    pred_start = pd.Timestamp("2025-01-01")
    ax_line.axvline(x=pred_start, color="red", linestyle=":", linewidth=2)
    y_max = max(y_hist.max(), y_pred.max()) if len(y_pred) > 0 else y_hist.max()
    ax_line.text(pred_start, y_max * 0.96, "Prediction Starts", fontsize=9, color="red", ha="left")
    ax_line.annotate(f"Peak ₹{peak_val:.1f} Cr", xy=(peak_date, peak_val), xytext=(peak_date + pd.DateOffset(months=6), peak_val + 0.5),
                     fontsize=10, color="#00BFFF", arrowprops=dict(arrowstyle="->", color="#00BFFF", lw=1.5), ha="left")

    ax_line.set_ylabel("Revenue (₹ Crore)", fontsize=10)
    ax_line.set_title("Revenue trend (2015–2025)", fontsize=11, pad=6)
    ax_line.legend(loc="upper left", fontsize=9)
    ax_line.set_xlim(x_hist.min(), x_pred.max() if len(x_pred) > 0 else x_hist.max())
    ax_line.spines["top"].set_visible(False)
    ax_line.spines["right"].set_visible(False)
    plt.setp(ax_line.xaxis.get_majorticklabels(), rotation=25, ha="right")

    # ---- Row 1: Product bar (left) + Donut (right) ----
    def add_bar_labels(ax, vals_cr, gap=0.15):
        max_x = max(vals_cr) * (1 + gap)
        ax.set_xlim(0, max_x)
        for bar, v in zip(ax.patches, vals_cr):
            ax.text(v + max_x * 0.015, bar.get_y() + bar.get_height() / 2, f"₹{v:.0f}", va="center", fontsize=8, color="white")

    ax1 = fig.add_subplot(gs[1, 0])
    ax1.barh(rev_product.index, rev_product.values / 1e7, color=product_colors, height=0.65, edgecolor="none")
    ax1.set_xlabel("₹ Crore", fontsize=9)
    ax1.set_title("Product performance", fontsize=11, pad=6)
    add_bar_labels(ax1, rev_product.values / 1e7)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)

    ax_pie = fig.add_subplot(gs[1, 1])
    colors_pie = ["#1E90FF", "#FF8C00", "#228B22", "#9370DB", "#DC143C"][:len(cat_share)]
    explode = [0.04 if i == 0 else 0 for i in range(len(cat_share))]
    cat_iter = iter(cat_share.index)
    wedges, _, autotexts = ax_pie.pie(
        cat_share.values, labels=None, autopct=lambda p: f"{p:.0f}%\n{next(cat_iter)}",
        colors=colors_pie, startangle=90, pctdistance=0.72, explode=explode,
        wedgeprops=dict(width=0.5, edgecolor="white", linewidth=1.5),
    )
    for t in autotexts:
        t.set_fontsize(8)
        t.set_color("white")
    ax_pie.text(0, 0, f"₹{total_revenue/1e7:.0f} Cr", ha="center", va="center", fontsize=11, fontweight="bold", color="white")
    ax_pie.set_title("Category share", fontsize=11, pad=6)

    # ---- Row 2: Heatmap (left) + Map (right) ----
    ax_heat = fig.add_subplot(gs[2, 0])
    vals = heatmap_data.values / 1e7
    im = ax_heat.imshow(vals, aspect="auto", cmap="YlOrRd", vmin=vals.min(), vmax=vals.max(), extent=[0, vals.shape[1], vals.shape[0], 0])
    ax_heat.set_xticks(np.arange(vals.shape[1]) + 0.5)
    ax_heat.set_xticklabels(heatmap_data.columns.astype(int), rotation=45, ha="right", fontsize=9)
    ax_heat.set_yticks(np.arange(12) + 0.5)
    ax_heat.set_yticklabels(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], fontsize=9)
    ax_heat.set_xlabel("Year", fontsize=9)
    ax_heat.set_ylabel("Month", fontsize=9)
    ax_heat.set_title("Monthly revenue by year", fontsize=11, pad=6)
    mid = (vals.min() + vals.max()) / 2
    for i in range(vals.shape[0]):
        for j in range(vals.shape[1]):
            c = "white" if vals[i, j] > mid else "black"
            ax_heat.text(j + 0.5, i + 0.5, f"{vals[i, j]:.0f}", ha="center", va="center", fontsize=7, color=c)
    plt.colorbar(im, ax=ax_heat, label="₹ Cr", shrink=0.6)

    ax_map = fig.add_subplot(gs[2, 1])
    try:
        cmap = matplotlib.colormaps.get_cmap("YlOrRd")
    except AttributeError:
        cmap = plt.cm.YlOrRd
    norm_map = Normalize(vmin=rev_region.min(), vmax=rev_region.max())
    poly = Polygon(INDIA_OUTLINE, fill=True, facecolor="#2a2a2a", edgecolor="white", linewidth=1.5, alpha=0.8)
    ax_map.add_patch(poly)
    ax_map.set_xlim(65, 100)
    ax_map.set_ylim(5, 36)
    ax_map.set_aspect("equal")
    ax_map.axis("off")
    ax_map.set_title("Sales by region (India)", fontsize=11, pad=6)
    for region in ["North", "South", "East", "West"]:
        val = rev_region.get(region, 0)
        color = cmap(norm_map(val))
        lon, lat = REGION_POSITIONS[region]
        ax_map.plot(lon, lat, "o", markersize=26, color=color, markeredgecolor="white", markeredgewidth=1.5)
        ax_map.text(lon, lat - 2, f"{region}\n₹{val/1e7:.0f} Cr", ha="center", va="top", fontsize=8, color="white")

    # Save
    save_path = os.path.join(OUTPUT_DIR, "DVST_Dashboard_Final.png")
    plt.savefig(save_path, dpi=200, bbox_inches="tight", facecolor=fig.get_facecolor(), edgecolor="none")
    print(f"Dashboard saved: {save_path}")

    plt.show()


def main():
    print("DVST Project — Run & Live Dashboard\n")
    df, pred_df = load_data()
    print("Opening dashboard... Close window to exit.\n")
    show_live_dashboard(df, pred_df)
    print("Done.")


if __name__ == "__main__":
    main()
