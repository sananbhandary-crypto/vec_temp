import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OrdinalEncoder
from sklearn.model_selection import RandomizedSearchCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
import numpy as np
import joblib
import json
import xgboost as xgb
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import cross_val_score

# -----------------------------
# LOAD DATA
# -----------------------------
# Using the requested dataset
DATASET_PATH = "fashion_dataset_final_v5.csv"
df = pd.read_csv(DATASET_PATH)

# Clean data
df = df.dropna()

# -----------------------------
# FEATURES & TARGET
# -----------------------------
# Target is now Category (specific style)
target = 'Category'

features = [
    'Gender',
    'Season',
    'Usage',
    'Fit Type',
    'Color',
    'Size',
    'Brand Tier',
    'price_category',
    'style_tag'
]

# Ensure features are in the dataframe
df = df[features + [target]]

# -----------------------------
# PREPROCESSING
# -----------------------------
X = df[features]
y = df[target]

categorical_cols = features
numerical_cols = []

# Lowercase categorical data for consistency
for col in categorical_cols:
    X[col] = X[col].astype(str).str.lower()

# Create Preprocessor
preprocessor = ColumnTransformer(
    transformers=[
        ('cat', OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1), categorical_cols)
    ]
)

# Target encoding
le_target = LabelEncoder()
y_encoded = le_target.fit_transform(y)
encoders = {target: le_target}

# -----------------------------
# SPLIT
# -----------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
)

# -----------------------------
# MODELS & TUNING
# -----------------------------
models_params = {
    "Decision Tree": (
        DecisionTreeClassifier(random_state=42),
        {
            'classifier__max_depth': [15, 25, 35, None],
            'classifier__min_samples_split': [2, 5, 10],
            'classifier__criterion': ['gini', 'entropy']
        }
    ),
    "Random Forest": (
        RandomForestClassifier(random_state=42),
        {
            'classifier__n_estimators': [250, 350, 500],
            'classifier__max_depth': [25, 35, 45, None],
            'classifier__min_samples_split': [2, 5],
            'classifier__bootstrap': [True, False]
        }
    ),
    "SVM": (
        SVC(probability=True, random_state=42),
        {
            'classifier__C': [1, 10, 100],
            'classifier__gamma': ['scale', 'auto'],
            'classifier__kernel': ['rbf']
        }
    ),
    "XGBoost": (
        xgb.XGBClassifier(use_label_encoder=False, eval_metric='mlogloss', random_state=42),
        {
            'classifier__n_estimators': [100, 250, 400],
            'classifier__max_depth': [10, 20, 30],
            'classifier__learning_rate': [0.01, 0.05, 0.1]
        }
    )
}

# -----------------------------
# TRAIN & EVALUATE
# -----------------------------
results_table = []
conf_matrices = {}
best_pipeline = None
best_accuracy = 0

print("🚀 Starting Model Training and Hyperparameter Tuning...")

for name, (model_cls, params) in models_params.items():
    print(f"Training {name}...")
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', model_cls)
    ])

    # Randomized Search
    search = RandomizedSearchCV(pipeline, params, n_iter=5, cv=3, random_state=42, n_jobs=-1)
    search.fit(X_train, y_train)

    best_inner_pipeline = search.best_estimator_
    y_pred = best_inner_pipeline.predict(X_test)
    y_train_pred = best_inner_pipeline.predict(X_train)
    
    train_acc = accuracy_score(y_train, y_train_pred) * 100
    test_acc = accuracy_score(y_test, y_pred) * 100
    prec = precision_score(y_test, y_pred, average='macro', zero_division=0) * 100
    rec = recall_score(y_test, y_pred, average='macro', zero_division=0) * 100
    f1 = f1_score(y_test, y_pred, average='macro', zero_division=0) * 100
    
    conf_matrices[name] = confusion_matrix(y_test, y_pred)
    results_table.append({
        "name": name,
        "Train Acc": round(train_acc, 2),
        "Test Acc": round(test_acc, 2),
        "Precision": round(prec, 2),
        "Recall": round(rec, 2),
        "F1 Score": round(f1, 2)
    })

    if test_acc > best_accuracy:
        best_accuracy = test_acc
        best_pipeline = best_inner_pipeline

print("\n📈 Model Performance Summary:")
for result in results_table:
    print(f"{result['name']}: Train Acc: {result['Train Acc']}%, Test Acc: {result['Test Acc']}%, Precision: {result['Precision']}%, Recall: {result['Recall']}%, F1: {result['F1 Score']}%")

print("\n📊 FINAL RESULTS TABLE\n")

print("{:<15} {:<10} {:<10} {:<10} {:<10}".format(
    "Model", "Accuracy", "Precision", "Recall", "F1 Score"
))

for r in results_table:
    print("{:<15} {:<10} {:<10} {:<10} {:<10}".format(
        r["name"],
        r["Test Acc"],
        r["Precision"],
        r["Recall"],
        r["F1 Score"]
    ))
# -----------------------------
# SAVE BEST MODEL
# -----------------------------
joblib.dump(best_pipeline, "best_model.pkl")
joblib.dump(encoders, "encoders.pkl")

print(f"✅ Best model ({best_pipeline.named_steps['classifier'].__class__.__name__}) saved with {best_accuracy:.2f}% accuracy")

# Export Metrics for Frontend Report Page
classes = le_target.classes_.tolist()
# Use the best model for confusion matrix
best_model_name = next(r["name"] for r in results_table if r["Test Acc"] == round(best_accuracy, 2))

with open("metrics.json", "w") as f:
    json.dump({
        "metrics": results_table,
        "cm": {
            "classes": classes,
            "matrix": conf_matrices[best_model_name].tolist()
        }
    }, f)

print("📊 Metrics exported to metrics.json")

# -----------------------------
# GENERATE GRAPHS
# -----------------------------
print("📊 Generating graphs...")

models = [r['name'] for r in results_table]
train_accs = [r['Train Acc'] for r in results_table]
test_accs = [r['Test Acc'] for r in results_table]

# Accuracy comparison
plt.figure(figsize=(10,6))
x = np.arange(len(models))

bars1 = plt.bar(x-0.2, train_accs, width=0.4, label='Train Accuracy')
bars2 = plt.bar(x+0.2, test_accs, width=0.4, label='Test Accuracy')

plt.xticks(x, models)
plt.ylabel('Accuracy (%)')
plt.title('Model Accuracy Comparison')
plt.legend()

# ✅ ADD %
for bar in bars1:
    yval = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2, yval, f'{yval:.1f}%', ha='center', va='bottom')

for bar in bars2:
    yval = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2, yval, f'{yval:.1f}%', ha='center', va='bottom')

plt.show()

# Other metrics
metrics = ['Precision', 'Recall', 'F1 Score']

for metric in metrics:
    values = [r[metric] for r in results_table]

    plt.figure(figsize=(10,6))
    bars = plt.bar(models, values)

    plt.ylabel(f'{metric} (%)')
    plt.title(f'Model {metric} Comparison')

    # ✅ ADD %
    for bar in bars:
        yval = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2, yval, f'{yval:.1f}%', ha='center', va='bottom')

    plt.savefig(f"{metric.lower().replace(' ', '_')}_comparison.png")
    plt.close()

# Confusion Matrix for best model
cm = conf_matrices[best_model_name]
plt.figure(figsize=(10,8))
sns.heatmap(cm, annot=True, fmt='d', xticklabels=classes, yticklabels=classes, cmap='Blues')
plt.title(f'Confusion Matrix for {best_model_name}')
plt.show()

#Kfold
print("\n🔁 Performing K-Fold Cross Validation...")

kfold_results = {}

for name, (model_cls, _) in models_params.items():
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', model_cls)
    ])

    scores = cross_val_score(pipeline, X, y_encoded, cv=5)

    kfold_results[name] = scores.mean() * 100
    print(f"{name}: {scores.mean()*100:.2f}%")

plt.figure(figsize=(8,5))

names = list(kfold_results.keys())
values = list(kfold_results.values())

bars = plt.bar(names, values)

plt.ylabel("Accuracy (%)")
plt.title("K-Fold Cross Validation Accuracy")

# 🔥 ADD THIS PART
for bar in bars:
    yval = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2, yval, f'{yval:.1f}%', ha='center', va='bottom')

plt.show()


