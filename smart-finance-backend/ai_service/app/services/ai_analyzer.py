import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

def analyze_financial_data(transactions):
    if not transactions:
        return {"message": "No transaction data available."}

    df = pd.DataFrame(transactions)
    df['created_at'] = pd.to_datetime(df['created_at'])
    df = df.sort_values(by='created_at')

    # Hitung total income dan expense
    total_income = df[df['type'] == 'income']['amount'].sum()
    total_expense = df[df['type'] == 'expense']['amount'].sum()
    balance = total_income - total_expense

    # Analisis pengeluaran berlebihan hanya untuk bulan ini
    current_month = pd.Timestamp.now().to_period('M')
    current_month_expenses = df[
        (df['type'] == 'expense') &
        (df['created_at'].dt.to_period('M') == current_month)
    ]
    avg_expense_current = current_month_expenses['amount'].mean() if not current_month_expenses.empty else 0
    high_expenses = current_month_expenses[current_month_expenses['amount'] > 1.5 * avg_expense_current]

    # Prediksi saldo masa depan (linear regression sederhana)
    df['month'] = df['created_at'].dt.to_period('M').astype(str)
    monthly_data = df.groupby('month').apply(
        lambda x: x.loc[x['type'] == 'income', 'amount'].sum()
        - x.loc[x['type'] == 'expense', 'amount'].sum()
    ).reset_index(name='net')

    if len(monthly_data) >= 2:
        monthly_data['t'] = np.arange(len(monthly_data))
        X = monthly_data[['t']]
        y = monthly_data['net']
        model = LinearRegression().fit(X, y)
        next_t = np.array([[len(monthly_data)]])
        predicted_net = float(model.predict(next_t))
        predicted_balance = balance + predicted_net
    else:
        predicted_balance = balance

    # Rekomendasi sederhana
    recommendations = []
    if total_expense > total_income * 0.8:
        recommendations.append("Pengeluaran Anda melebihi 80% dari pemasukan. Pertimbangkan untuk menabung.")
    if len(high_expenses) > 0:
        recommendations.append("Ada transaksi pengeluaran besar yang tidak biasa bulan ini.")
    if predicted_balance < 0:
        recommendations.append("Saldo diprediksi akan negatif bulan depan.")

    return {
        "summary": {
            "total_income": total_income,
            "total_expense": total_expense,
            "balance": balance,
            "predicted_balance_next_month": predicted_balance,
        },
        "recommendations": recommendations,
    }
