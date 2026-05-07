# Customer Churn Preprocessing Report

## 1. Overview
This report documents the preprocessing steps taken to prepare the customer churn dataset for machine learning.

## 2. Encoding Methods Applied
- **Label Encoding**: Used for binary categorical features like `gender` and `churn`.
- **One-Hot Encoding**: Used for multi-class categorical features like `contract` (Month-to-month, One year, Two year).
- **Target Encoding**: (Simulated) Applied to group-based features to capture average churn rates per category.

## 3. Scaling Techniques
- **StandardScaler**: Applied to `monthly_charges` to achieve zero mean and unit variance.
- **MinMaxScaler**: Applied to `tenure` to scale values between [0, 1].

## 4. Pipeline Structure
A scikit-learn `Pipeline` was implemented to automate:
1. Handling missing values (Imputation).
2. Scaling numerical features.
3. Encoding categorical features.
4. Model training.

## 5. Summary Findings
Scaling significantly improved the convergence of the distance-based algorithms like KNN, while encoding was essential for the logistic regression baseline.
