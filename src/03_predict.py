"""
DVST Project - Step 3: Train the Prediction Model & Generate 2025 Predictions
Uses LightGBM (fast, high accuracy, GPU-supported). Train on 2015-2023, test on 2024.
Reports MAE and R²; generates 2025 predictions for all product/region/month combinations.
"""

import os
import json
import pandas as pd
import numpy as np
from sklearn.metrics import mean_absolute_error, r2_score

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_PATH = os.path.join(BASE_DIR, "output", "01_cleaned_data.csv")
MODEL_DIR = os.path.join(BASE_DIR, "output")
PRED_2025_PATH = os.path.join(BASE_DIR, "output", "02_predictions_2025.csv")


def get_lgb():
    try:
        import lightgbm as lgb
        return lgb
    except ImportError:
        return None


def main():
    if not os.path.exists(INPUT_PATH):
        raise FileNotFoundError(f"Run 01_load_and_clean.py first. Expected: {INPUT_PATH}")
    print("Loading cleaned data...")
    df = pd.read_csv(INPUT_PATH)
    df["Date"] = pd.to_datetime(df["Date"])

    # Train: 2015-2023, Test: 2024
    train = df[df["Year"] <= 2023].copy()
    test = df[df["Year"] == 2024].copy()
    print(f"Train rows: {len(train)} (2015-2023), Test rows: {len(test)} (2024)")

    # Encode categoricals (same mapping for train, test, and 2025)
    from sklearn.preprocessing import LabelEncoder
    le_product = LabelEncoder()
    le_category = LabelEncoder()
    le_region = LabelEncoder()

    train["Product_enc"] = le_product.fit_transform(train["Product"].astype(str))
    train["Category_enc"] = le_category.fit_transform(train["Category"].astype(str))
    train["Region_enc"] = le_region.fit_transform(train["Region"].astype(str))

    def safe_transform(le, vals):
        seen = set(le.classes_)
        fallback = le.transform([le.classes_[0]])[0] if len(le.classes_) > 0 else 0
        return np.array([
            le.transform([v])[0] if v in seen else fallback
            for v in vals.astype(str)
        ])

    test["Product_enc"] = safe_transform(le_product, test["Product"])
    test["Category_enc"] = safe_transform(le_category, test["Category"])
    test["Region_enc"] = safe_transform(le_region, test["Region"])

    feature_cols = ["Year", "Month", "Product_enc", "Category_enc", "Region_enc"]
    target = "Revenue"

    X_train = train[feature_cols]
    y_train = train[target]
    X_test = test[feature_cols]
    y_test = test[target]

    lgb = get_lgb()
    if lgb is None:
        raise RuntimeError("LightGBM is required. Install with: pip install lightgbm")

    import lightgbm as lgb_module
    use_gpu = False
    try:
        # Try GPU (requires lightgbm built with GPU support)
        m = lgb_module.LGBMRegressor(
            n_estimators=300,
            learning_rate=0.05,
            max_depth=8,
            num_leaves=64,
            random_state=42,
            verbosity=-1,
            device="gpu",
            gpu_use_dp=False,
        )
        m.fit(X_train, y_train)
        model = m
        use_gpu = True
        print("Trained with GPU.")
    except Exception as e:
        print(f"GPU not available ({e}), using CPU.")
        model = lgb_module.LGBMRegressor(
            n_estimators=300,
            learning_rate=0.05,
            max_depth=8,
            num_leaves=64,
            random_state=42,
            verbosity=-1,
        )
        model.fit(X_train, y_train)

    # Evaluate on 2024
    y_pred_test = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred_test)
    r2 = r2_score(y_test, y_pred_test)
    print(f"\n--- Model performance on 2024 (test) ---")
    print(f"MAE:  {mae:,.2f}")
    print(f"R²:   {r2:.4f}")

    # Save encoders for 2025 (we need to build 2025 grid with same categories)
    encoders_path = os.path.join(MODEL_DIR, "encoders.json")
    encoders = {
        "Product": list(le_product.classes_),
        "Category": list(le_category.classes_),
        "Region": list(le_region.classes_),
    }
    with open(encoders_path, "w", encoding="utf-8") as f:
        json.dump(encoders, f, indent=2)

    # Build 2025 prediction grid: 12 months × 10 products × 4 regions = 480
    products = list(le_product.classes_)
    regions = list(le_region.classes_)
    categories = list(le_category.classes_)
    product_to_cat = train.set_index("Product")["Category"].to_dict()
    if not product_to_cat:
        product_to_cat = dict(zip(products, categories[:2] * 5))  # fallback

    rows_2025 = []
    for month in range(1, 13):
        for product in products:
            cat = product_to_cat.get(product, categories[0])
            for region in regions:
                rows_2025.append({
                    "Year": 2025,
                    "Month": month,
                    "Product": product,
                    "Category": cat,
                    "Region": region,
                })

    pred_df = pd.DataFrame(rows_2025)
    pred_df["Product_enc"] = le_product.transform(pred_df["Product"].astype(str))
    pred_df["Category_enc"] = le_category.transform(pred_df["Category"].astype(str))
    pred_df["Region_enc"] = le_region.transform(pred_df["Region"].astype(str))

    pred_df["Predicted_Revenue"] = model.predict(pred_df[feature_cols])
    pred_df["Date"] = pd.to_datetime(pred_df[["Year", "Month"]].assign(Day=1))

    out = pred_df[["Date", "Year", "Month", "Product", "Category", "Region", "Predicted_Revenue"]].copy()
    out.to_csv(PRED_2025_PATH, index=False, encoding="utf-8")
    print(f"\n2025 predictions saved: {PRED_2025_PATH} ({len(out)} rows)")
    print("Step 3 complete.")


if __name__ == "__main__":
    main()
