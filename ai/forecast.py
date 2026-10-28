# ==========================================
# INTELLIGENT INVENTORY AI
# Demand Forecasting + Reorder Intelligence
# ==========================================

import os
from pathlib import Path
from datetime import date, timedelta
import warnings
import mysql.connector
import pandas as pd
from sklearn.linear_model import LinearRegression

# Suppress pandas UserWarning when using mysql.connector with pd.read_sql
warnings.filterwarnings("ignore", message=".*pandas only supports SQLAlchemy.*")


# ==========================================
# LOAD ENVIRONMENT CONFIGURATION
# ==========================================

env_candidates = [
    Path(__file__).resolve().parent.parent / "backend" / ".env",
    Path("backend/.env"),
    Path(".env")
]

for env_candidate in env_candidates:
    if env_candidate.exists():
        with open(env_candidate, "r", encoding="utf-8") as env_file:
            for env_line in env_file:
                env_line = env_line.strip()
                if env_line and not env_line.startswith("#") and "=" in env_line:
                    k, v = env_line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip("'\"")
                    if k and k not in os.environ:
                        os.environ[k] = v
        break

db_host = os.environ.get("DB_HOST", "localhost")
db_port = int(os.environ.get("DB_PORT", 3306))
db_user = os.environ.get("DB_USER", "root")
db_password = os.environ.get("DB_PASSWORD", "")
db_name = os.environ.get("DB_NAME", "intelligent_inventory")


# ==========================================
# DATABASE CONNECTION
# ==========================================

db_kwargs = {
    "host": db_host,
    "port": db_port,
    "user": db_user,
    "password": db_password,
    "database": db_name
}
if os.environ.get("DB_SSL", "").lower() in ("true", "1", "yes", "required"):
    db_kwargs["ssl_disabled"] = False
connection = mysql.connector.connect(**db_kwargs)


# ==========================================
# READ SALES DATA
# ==========================================

query = """
    SELECT
        sale_id,
        product_id,
        quantity,
        sale_price,
        sale_date
    FROM sales
    ORDER BY sale_date
"""

sales_df = pd.read_sql(query, connection)


# ==========================================
# PREPARE DATE COLUMN
# ==========================================

sales_df["sale_date"] = pd.to_datetime(
    sales_df["sale_date"]
)


# ==========================================
# PREPARE DAILY DEMAND
# ==========================================

daily_demand = (
    sales_df
    .groupby(
        ["sale_date", "product_id"]
    )["quantity"]
    .sum()
    .reset_index()
)


# Rename quantity → demand

daily_demand = daily_demand.rename(
    columns={
        "quantity": "demand"
    }
)


# Sort data

daily_demand = daily_demand.sort_values(
    ["product_id", "sale_date"]
)


# ==========================================
# AI FORECASTING SETTINGS
# ==========================================

MIN_HISTORY = 5

FORECAST_DAYS = 7

MODEL_NAME = "Linear Regression"


# ==========================================
# FORECAST CONFIDENCE SETTINGS
# ==========================================

# Historical records required for HIGH confidence

HIGH_CONFIDENCE_HISTORY = 10


# Demand variability thresholds

LOW_VARIABILITY = 0.25

HIGH_VARIABILITY = 0.60


# ==========================================
# STORE FORECAST RESULTS
# ==========================================

forecast_results = []


# ==========================================
# TRAIN MODEL FOR EACH PRODUCT
# ==========================================

for product_id in daily_demand["product_id"].unique():

    # --------------------------------------
    # Get product historical demand
    # --------------------------------------

    product_data = daily_demand[
        daily_demand["product_id"] == product_id
    ].copy()

    product_data = product_data.sort_values(
        "sale_date"
    )


    # --------------------------------------
    # Check historical data
    # --------------------------------------

    if len(product_data) < MIN_HISTORY:

        continue


    # ======================================
    # CREATE AI FEATURES
    # ======================================

    # Overall time trend

    product_data["day_number"] = range(
        len(product_data)
    )


    # Day of week
    # Monday = 0
    # Sunday = 6

    product_data["day_of_week"] = (
        product_data["sale_date"]
        .dt.dayofweek
    )


    # Rolling average demand

    product_data["rolling_7_day_avg"] = (
        product_data["demand"]
        .rolling(
            window=7,
            min_periods=1
        )
        .mean()
    )


    # Rolling demand variability

    product_data["rolling_7_day_std"] = (
        product_data["demand"]
        .rolling(
            window=7,
            min_periods=1
        )
        .std()
        .fillna(0)
    )


    # ======================================
    # SELECT AI FEATURES
    # ======================================

    X = product_data[
        [
            "day_number",
            "day_of_week",
            "rolling_7_day_avg",
            "rolling_7_day_std"
        ]
    ]


    # Target variable

    y = product_data["demand"]


    # ======================================
    # TRAIN MACHINE LEARNING MODEL
    # ======================================

    model = LinearRegression()

    model.fit(
        X,
        y
    )


    # ======================================
    # PREPARE FUTURE DATES
    # ======================================

    last_date = product_data[
        "sale_date"
    ].max()

    last_historical_date = last_date.date()

    last_day = product_data[
        "day_number"
    ].max()


    # --------------------------------------
    # IMPORTANT:
    # Forecast must represent the NEXT
    # 7 future days.
    #
    # It must never display historical
    # dates as the current forecast window.
    # --------------------------------------

    forecast_start_date = max(
    date.today() + timedelta(days=1),
    last_historical_date + timedelta(days=1)
)


    future_dates = [
        forecast_start_date + timedelta(days=i)
        for i in range(
            FORECAST_DAYS
        )
    ]


    # ======================================
    # RECENT DEMAND INFORMATION
    # ======================================

    recent_average = (
        product_data[
            "demand"
        ]
        .tail(7)
        .mean()
    )


    recent_std = (
        product_data[
            "demand"
        ]
        .tail(7)
        .std()
    )


    # If standard deviation is unavailable

    if pd.isna(recent_std):

        recent_std = 0


    # ======================================
    # CALCULATE FORECAST CONFIDENCE
    # ======================================

    history_count = len(product_data)

    average_demand = (
        product_data["demand"].mean()
    )


    # Avoid division by zero

    if average_demand > 0:

        variability_ratio = (
            recent_std / average_demand
        )

    else:

        variability_ratio = 1


    # Determine confidence

    if (
        history_count >= HIGH_CONFIDENCE_HISTORY
        and variability_ratio <= LOW_VARIABILITY
    ):

        forecast_confidence = "HIGH"

    elif (
        history_count >= MIN_HISTORY
        and variability_ratio <= HIGH_VARIABILITY
    ):

        forecast_confidence = "MODERATE"

    else:

        forecast_confidence = "LOW"


    # ======================================
    # CREATE FUTURE FEATURES
    # ======================================

    future_days = pd.DataFrame({

        "day_number": range(
            last_day + 1,
            last_day + FORECAST_DAYS + 1
        ),

        "day_of_week": [
            future_date.weekday()
            for future_date in future_dates
        ],

        "rolling_7_day_avg": [
            recent_average
        ] * FORECAST_DAYS,

        "rolling_7_day_std": [
            recent_std
        ] * FORECAST_DAYS
    })


    # ======================================
    # GENERATE AI FORECAST
    # ======================================

    predictions = model.predict(
        future_days
    )


    # Demand cannot be negative

    predictions = predictions.clip(
        min=0
    )


    # ======================================
    # STORE FORECAST RESULTS
    # ======================================

    for i, prediction in enumerate(
        predictions
    ):

        # Use the actual future forecast
        # date instead of historical last_date.

        forecast_date = future_dates[i]


        forecast_results.append({

            "product_id": int(
                product_id
            ),

            "forecast_date":
                forecast_date,

            "predicted_demand":
                round(
                    float(prediction),
                    2
                ),

            "model_used":
                MODEL_NAME,

            "forecast_confidence":
                forecast_confidence

        })


# ==========================================
# CREATE FORECAST DATAFRAME
# ==========================================

forecast_df = pd.DataFrame(
    forecast_results
)


# ==========================================
# READ CURRENT INVENTORY
# ==========================================

stock_query = """
    SELECT
        product_id,
        product_name,
        current_stock,
        minimum_stock,
        reorder_level
    FROM products
"""


stock_df = pd.read_sql(
    stock_query,
    connection
)


# ==========================================
# CALCULATE 7-DAY FORECAST
# ==========================================

forecast_summary = (

    forecast_df
    .groupby(
        "product_id"
    )["predicted_demand"]
    .sum()
    .reset_index()
)


forecast_summary = (
    forecast_summary.rename(
        columns={
            "predicted_demand":
                "forecast_7_days"
        }
    )
)


# ==========================================
# COMBINE FORECAST + INVENTORY
# ==========================================

reorder_df = forecast_summary.merge(
    stock_df,
    on="product_id",
    how="left"
)


# ==========================================
# CALCULATE DEMAND VARIABILITY
# ==========================================

demand_variability = (

    daily_demand
    .groupby(
        "product_id"
    )["demand"]
    .std()
    .reset_index()
)


demand_variability = (
    demand_variability.rename(
        columns={
            "demand":
                "demand_std"
        }
    )
)


reorder_df = reorder_df.merge(
    demand_variability,
    on="product_id",
    how="left"
)


reorder_df["demand_std"] = (
    reorder_df["demand_std"]
    .fillna(0)
)


# ==========================================
# AI SAFETY STOCK
# ==========================================

# Safety stock is based on demand
# variability rather than fixed inventory.

reorder_df["safety_stock"] = (
    reorder_df["demand_std"] * 1.65
)


# ==========================================
# RECOMMENDED INVENTORY LEVEL
# ==========================================

reorder_df["recommended_stock_level"] = (

    reorder_df["forecast_7_days"]

    + reorder_df["safety_stock"]
)


# ==========================================
# INTELLIGENT REORDER QUANTITY
# ==========================================

reorder_df["recommended_reorder"] = (

    reorder_df["recommended_stock_level"]

    - reorder_df["current_stock"]
)


# Reorder cannot be negative

reorder_df["recommended_reorder"] = (

    reorder_df[
        "recommended_reorder"
    ]
    .clip(lower=0)
)


# ==========================================
# ROUND AI RESULTS
# ==========================================

reorder_df["forecast_7_days"] = (
    reorder_df[
        "forecast_7_days"
    ].round(2)
)


reorder_df["demand_std"] = (
    reorder_df[
        "demand_std"
    ].round(2)
)


reorder_df["safety_stock"] = (
    reorder_df[
        "safety_stock"
    ].round(2)
)


reorder_df["recommended_stock_level"] = (
    reorder_df[
        "recommended_stock_level"
    ].round(2)
)


reorder_df["recommended_reorder"] = (

    reorder_df[
        "recommended_reorder"
    ]
    .round(0)
    .astype(int)
)


# ==========================================
# DETERMINE INVENTORY STATUS
# ==========================================

def get_stock_status(row):

    if row["recommended_reorder"] > 0:

        return "REORDER RECOMMENDED"


    elif (
        row["current_stock"]
        <= row["reorder_level"]
    ):

        return "MONITOR"


    else:

        return "SUFFICIENT STOCK"


reorder_df["stock_status"] = (
    reorder_df.apply(
        get_stock_status,
        axis=1
    )
)


# ==========================================
# CREATE AI LOOKUP
# ==========================================

ai_lookup = reorder_df.set_index(
    "product_id"
)


# ==========================================
# SAVE DAILY FORECASTS TO MYSQL
# ==========================================

cursor = connection.cursor()

# Wrap forecast deletion and insertion in an atomic transaction
# to prevent data loss if an unexpected error occurs midway.
try:
    if connection.in_transaction:
        connection.commit()
    try:
        connection.start_transaction()
    except Exception:
        pass

    # Remove previous daily forecasts
    cursor.execute("DELETE FROM forecasts")

    insert_forecast_query = """
        INSERT INTO forecasts
        (
            product_id,
            forecast_date,
            predicted_demand,
            model_used,
            forecast_confidence
        )
        VALUES (%s, %s, %s, %s, %s)
    """

    for result in forecast_results:
        cursor.execute(
            insert_forecast_query,
            (
                result["product_id"],
                result["forecast_date"],
                result["predicted_demand"],
                result["model_used"],
                result["forecast_confidence"]
            )
        )

    # Remove previous AI recommendations
    cursor.execute("DELETE FROM ai_reorder_recommendations")

    insert_recommendation_query = """
        INSERT INTO ai_reorder_recommendations
        (
            product_id,
            forecast_7_days,
            demand_std,
            safety_stock,
            recommended_stock_level,
            recommended_reorder,
            stock_status,
            forecast_confidence
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """

    for product_id, ai_data in ai_lookup.iterrows():
        product_forecast = forecast_df[
            forecast_df["product_id"] == product_id
        ]
        forecast_confidence = (
            product_forecast[
                "forecast_confidence"
            ].iloc[0]
        )

        cursor.execute(
            insert_recommendation_query,
            (
                int(product_id),
                float(ai_data["forecast_7_days"]),
                float(ai_data["demand_std"]),
                float(ai_data["safety_stock"]),
                float(ai_data["recommended_stock_level"]),
                int(ai_data["recommended_reorder"]),
                ai_data["stock_status"],
                forecast_confidence
            )
        )

    connection.commit()
    print("Forecasts and reorder recommendations successfully saved to database.")

except Exception as save_error:
    connection.rollback()
    print(f"Error saving AI forecast results: {save_error}")
    raise save_error

finally:
    cursor.close()


# ==========================================
# PRODUCTS WITHOUT SUFFICIENT HISTORY
# ==========================================

all_products = stock_df.copy()


forecasted_product_ids = set(
    forecast_df[
        "product_id"
    ]
)


missing_products = all_products[
    ~all_products[
        "product_id"
    ].isin(
        forecasted_product_ids
    )
].copy()


# ==========================================
# DISPLAY PRODUCTS WITHOUT HISTORY
# ==========================================

if len(missing_products) > 0:

    print("")

    print(
        "=========================================="
    )

    print(
        "PRODUCTS WITHOUT SUFFICIENT HISTORY"
    )

    print(
        "=========================================="
    )

    print(
        missing_products[
            [
                "product_id",
                "product_name",
                "current_stock"
            ]
        ].to_string(
            index=False
        )
    )

    print("")

    print(
        "These products will become forecastable"
    )

    print(
        "after sufficient sales history is collected."
    )

    print(
        "=========================================="
    )


# ==========================================
# DISPLAY AI REORDER RECOMMENDATIONS
# ==========================================

print("")

print(
    "=========================================="
)

print(
    "AI INVENTORY INTELLIGENCE"
)

print(
    "=========================================="
)


print(
    reorder_df[
        [
            "product_id",
            "product_name",
            "current_stock",
            "forecast_7_days",
            "demand_std",
            "safety_stock",
            "recommended_reorder",
            "stock_status"
        ]
    ].to_string(
        index=False
    )
)


# ==========================================
# SUMMARY
# ==========================================

print("")

print(
    "=========================================="
)

print(
    " AI SYSTEM SUMMARY"
)

print(
    "=========================================="
)


print(
    f"Products forecasted: "
    f"{forecast_df['product_id'].nunique()}"
)


print(
    f"Forecast records created: "
    f"{len(forecast_df)}"
)


print(
    f"Products without sufficient history: "
    f"{len(missing_products)}"
)


print("")

print(
    "Sample forecast records:"
)


print(
    forecast_df
    .head(10)
    .to_string(
        index=False
    )
)


print("")

print(
    "=========================================="
)

print(
    " AI FORECASTING + REORDER ANALYSIS COMPLETE"
)

print(
    "=========================================="
)


# ==========================================
# CLOSE DATABASE CONNECTION
# ==========================================

connection.close()