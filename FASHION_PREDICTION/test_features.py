import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OrdinalEncoder, StandardScaler
import xgboost as xgb
import warnings
warnings.filterwarnings('ignore')

df = pd.read_csv("fashion_dataset_final (2).csv").dropna()
target = 'Category'

def test_features(features_list, name):
    X = df[features_list]
    y = df[target]
    
    cat_cols = X.select_dtypes(include=['object']).columns.tolist()
    num_cols = X.select_dtypes(exclude=['object']).columns.tolist()
    
    for col in cat_cols:
        X[col] = X[col].astype(str).str.lower()
        
    transformers = []
    if cat_cols:
        transformers.append(('cat', OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1), cat_cols))
    if num_cols:
        transformers.append(('num', StandardScaler(), num_cols))
        
    preprocessor = ColumnTransformer(transformers=transformers)
    
    le_target = LabelEncoder()
    y_encoded = le_target.fit_transform(y)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )
    
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', xgb.XGBClassifier(use_label_encoder=False, eval_metric='mlogloss', random_state=42))
    ])
    
    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred) * 100
    print(f"{name} Accuracy: {acc:.2f}%")

current_features = ['Gender', 'Age Group', 'Season', 'Usage', 'Fit Type', 'Color', 'Size', 'Material', 'Brand Tier', 'Garment Part', 'Sleeve Type']
test_features(current_features, "Current Features")

new_features_1 = current_features + ['Formality']
test_features(new_features_1, "Current + Formality")

new_features_2 = current_features + ['Formality', 'Base Price (INR)']
test_features(new_features_2, "Current + Formality + Base Price")

new_features_3 = current_features + ['Formality', 'Brand']
test_features(new_features_3, "Current + Formality + Brand")

