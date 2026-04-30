import pandas as pd
import random
import numpy as np

# Configuration
ROWS_PER_CATEGORY = 750
FILE_NAME = "fashion_dataset_final_v5.csv"

# Options
GENDERS = ["Men", "Women", "Unisex"]
AGE_GROUPS = ["Kids", "Teens", "Adults"]
SIZES = ["XS", "S", "M", "L", "XL"]
FIT_TYPES = ["Slim", "Regular", "Loose"]
COLORS = ["Black", "White", "Blue", "Navy", "Grey", "Red", "Pink", "Green", "Yellow", "Beige", "Brown"]
SEASONS = ["Summer", "Winter", "Monsoon", "All"]

# Brands by Tier
BRANDS_BY_TIER = {
    "Budget": ["Zudio", "V-Mart", "Max Fashion", "Reliance Trends", "Dollar", "Rupa", "Pantaloons"],
    "Mid-range": ["H&M", "Zara", "Mango", "United Colors of Benetton", "FabIndia", "Marks & Spencer", "Jack & Jones"],
    "Premium": ["Levi's", "Adidas", "Nike", "Puma", "Tommy Hilfiger", "Calvin Klein", "Ralph Lauren", "Lacoste"]
}

# Categories and their strict mappings for 90%+ accuracy
CATEGORY_DETAILS = {
    "T-Shirt": {"Materials": ["Cotton", "Polyester"], "Part": "Top", "Sleeve": "Short", "Formality": 1},
    "Shirt": {"Materials": ["Cotton", "Linen"], "Part": "Top", "Sleeve": "Long", "Formality": 3},
    "Jeans": {"Materials": ["Denim"], "Part": "Bottom", "Sleeve": "None", "Formality": 1},
    "Shorts": {"Materials": ["Cotton", "Polyester"], "Part": "Bottom", "Sleeve": "None", "Formality": 1},
    "Trousers": {"Materials": ["Cotton", "Wool"], "Part": "Bottom", "Sleeve": "None", "Formality": 4},
    "Trackpants": {"Materials": ["Polyester"], "Part": "Bottom", "Sleeve": "None", "Formality": 1},
    "Leggings": {"Materials": ["Polyester"], "Part": "Bottom", "Sleeve": "None", "Formality": 1},
    "Hoodie": {"Materials": ["Cotton", "Polyester"], "Part": "Top", "Sleeve": "Long", "Formality": 1},
    "Jacket": {"Materials": ["Leather", "Polyester"], "Part": "Outerwear", "Sleeve": "Long", "Formality": 2},
    "Blazer": {"Materials": ["Wool", "Blended"], "Part": "Outerwear", "Sleeve": "Long", "Formality": 5},
    "Kurti": {"Materials": ["Silk", "Cotton"], "Part": "Top", "Sleeve": "Long", "Formality": 3},
    "Dress": {"Materials": ["Silk", "Chiffon", "Polyester"], "Part": "Full-body", "Sleeve": "Short", "Formality": 4},
    "Skirt": {"Materials": ["Cotton", "Polyester", "Denim"], "Part": "Bottom", "Sleeve": "None", "Formality": 2},
    "Thermal": {"Materials": ["Wool", "Blended"], "Part": "Top", "Sleeve": "Long", "Formality": 1},
    "Tank Top": {"Materials": ["Cotton", "Polyester"], "Part": "Top", "Sleeve": "Sleeveless", "Formality": 1},
    "Sweater": {"Materials": ["Wool", "Blended"], "Part": "Top", "Sleeve": "Long", "Formality": 2},
    "Coat": {"Materials": ["Wool", "Blended", "Polyester"], "Part": "Outerwear", "Sleeve": "Long", "Formality": 5},
    # New Ethnic Categories
    "Kurta": {"Materials": ["Cotton", "Silk", "Linen"], "Part": "Top", "Sleeve": "Long", "Formality": 3},
    "Pyjama": {"Materials": ["Cotton", "Silk"], "Part": "Bottom", "Sleeve": "None", "Formality": 3},
    "Nehru Jacket": {"Materials": ["Wool", "Blended", "Silk"], "Part": "Outerwear", "Sleeve": "Sleeveless", "Formality": 4},
    "Salwar": {"Materials": ["Cotton", "Silk"], "Part": "Bottom", "Sleeve": "None", "Formality": 3},
    "Ethnic Jacket": {"Materials": ["Silk", "Cotton", "Blended"], "Part": "Outerwear", "Sleeve": "Long", "Formality": 4}
}

# Strictly map categories back to usage to ensure valid pairs
USAGE_LOOKUP = {
    "T-Shirt": ["Sports", "Casual"],
    "Shirt": ["Formal", "Party"],
    "Jeans": ["Casual"],
    "Shorts": ["Sports", "Casual"],
    "Trousers": ["Formal"],
    "Trackpants": ["Sports"],
    "Leggings": ["Sports", "Casual"],
    "Hoodie": ["Casual"],
    "Jacket": ["Casual"],
    "Blazer": ["Formal", "Party"],
    "Kurti": ["Ethnic"],
    "Dress": ["Ethnic", "Party"],
    "Skirt": ["Party"],
    "Thermal": ["Casual"],
    "Tank Top": ["Sports", "Casual"],
    "Sweater": ["Casual"],
    "Coat": ["Formal"],
    "Kurta": ["Ethnic"],
    "Pyjama": ["Ethnic"],
    "Nehru Jacket": ["Ethnic", "Party"],
    "Salwar": ["Ethnic"],
    "Ethnic Jacket": ["Ethnic", "Party"]
}

def generate_row_for_category(category):
    tier = random.choice(["Budget", "Mid-range", "Premium"])
    brand = random.choice(BRANDS_BY_TIER[tier])
    usage = random.choice(USAGE_LOOKUP[category])
    
    cat_info = CATEGORY_DETAILS[category]
    material = random.choice(cat_info["Materials"])
    
    # Strict Gender Logic
    if category in ["Kurti", "Dress", "Skirt", "Leggings", "Salwar"]:
        gender = "Women"
    elif category in ["Kurta", "Pyjama", "Nehru Jacket"]:
        gender = "Men"
    else:
        gender = random.choice(GENDERS)
        
    age_group = random.choice(AGE_GROUPS)
    color = random.choice(COLORS)
    size = random.choice(SIZES)
    fit = random.choice(FIT_TYPES)
    
    if category in ["Thermal", "Sweater", "Coat"]:
        season = "Winter"
    elif category in ["Shorts", "Tank Top"]:
        season = "Summer"
    else:
        season = random.choice(SEASONS)
        
    if tier == "Budget":
        base_price = random.randint(300, 1200)
    elif tier == "Mid-range":
        base_price = random.randint(1200, 3500)
    else:
        base_price = random.randint(3500, 12000)
        
    discount = random.choice([0, 10, 20, 30, 40, 50])
    final_price = int(base_price * (1 - discount/100))
    
    rating = round(random.uniform(3.0, 5.0), 1)
    if tier == "Premium": rating = round(random.uniform(4.0, 5.0), 1)
    
    reviews = random.randint(10, 10000)
    in_stock = random.random() > 0.1
    
    return {
        "Gender": gender,
        "Age Group": age_group,
        "Category": category,
        "Brand": brand,
        "Brand Tier": tier,
        "Color": color,
        "Material": material,
        "Size": size,
        "Fit Type": fit,
        "Season": season,
        "Usage": usage,
        "Base Price (INR)": base_price,
        "Discount (%)": discount,
        "Final Price (INR)": final_price,
        "Rating": rating,
        "Number of Reviews": reviews,
        "In Stock": in_stock,
        "Garment Part": cat_info["Part"],
        "Sleeve Type": cat_info["Sleeve"],
        "Formality": cat_info["Formality"]
    }

print(f"Generating balanced dataset ({ROWS_PER_CATEGORY} rows per category)...")
rows = []
for category in CATEGORY_DETAILS.keys():
    for _ in range(ROWS_PER_CATEGORY):
        rows.append(generate_row_for_category(category))

df = pd.DataFrame(rows)
df = df.sample(frac=1).reset_index(drop=True) # Shuffle
df.to_csv(FILE_NAME, index=False)
print(f"Successfully saved {len(df)} rows to {FILE_NAME}")
