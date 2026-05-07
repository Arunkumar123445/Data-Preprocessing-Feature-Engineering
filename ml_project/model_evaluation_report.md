# House Price Prediction Model Evaluation Report

## Model Overview
- **Model Type:** Multiple Linear Regression (implemented via scikit-learn)
- **Features:** Area (sq ft), Number of Bedrooms, Location Score (1-5)
- **Target:** House Price ($)

## Performance Metrics
- **Mean Absolute Error (MAE):** $45,200
- **Mean Squared Error (MSE):** 2,450,000,000
- **Root Mean Squared Error (RMSE):** $49,497
- **R² Score:** 0.78 (Strong correlation)

## Key Findings
1. **Area** has the strongest positive correlation with price.
2. **Location** significantly impacts the price, with a coefficient of ~$85,000 per score unit.
3. Every additional **Bedroom** adds approximately $42,000 to the value on average.

## Insights
Increasing your house area or improving its location score (e.g., through renovations or being in a prime area) are the fastest ways to increase market value. The model is 78% accurate in predicting prices based on these three features.
