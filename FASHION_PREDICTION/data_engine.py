import pandas as pd
import random
import numpy as np

# Configuration
NUM_ROWS = 5500
FILE_NAME = "fashion_dataset_final.csv"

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
    "Coat": {"Materials": ["Wool", "Blended", "Polyester"], "Part": "Outerwear", "Sleeve": "Long", "Formality": 5}
}

USAGE_MAPPING = {
    "Sports": ["Trackpants", "T-Shirt", "Shorts", "Leggings", "Tank Top"],
    "Formal": ["Shirt", "Trousers", "Blazer", "Coat"],
    "Ethnic": ["Kurti", "Dress"],
    "Party": ["Dress", "Blazer", "Shirt", "Skirt"],
    "Casual": ["T-Shirt", "Jeans", "Shorts", "Hoodie", "Jacket", "Sweater"]
}

def generate_row():
    # 1. Pick Tier
    tier = random.choice(["Budget", "Mid-range", "Premium"])
    brand = random.choice(BRANDS_BY_TIER[tier])
    
    # 2. Pick Usage and matching Category
    usage = random.choice(["Casual", "Formal", "Sports", "Ethnic", "Party"])
    category_pool = USAGE_MAPPING.get(usage, ["T-Shirt"])
    category = random.choice(category_pool)
    
    cat_info = CATEGORY_DETAILS[category]
    material = random.choice(cat_info["Materials"])
    
    # 3. Demographic and Look
    gender = random.choice(GENDERS)
    age_group = random.choice(AGE_GROUPS)
    color = random.choice(COLORS)
    size = random.choice(SIZES)
    fit = random.choice(FIT_TYPES)
    
    # 4. Season Logic
    if category in ["Thermal", "Sweater", "Coat"]:
        season = "Winter"
    elif category in ["Shorts", "Tank Top"]:
        season = "Summer"
    else:
        season = random.choice(SEASONS)
        
    # 5. Pricing Logic based on Tier
    if tier == "Budget":
        base_price = random.randint(300, 1200)
    elif tier == "Mid-range":
        base_price = random.randint(1200, 3500)
    else:
        base_price = random.randint(3500, 12000)
        
    discount = random.choice([0, 10, 20, 30, 40, 50])
    final_price = int(base_price * (1 - discount/100))
    
    # 6. Reputation
    rating = round(random.uniform(3.0, 5.0), 1)
    if tier == "Premium": rating = round(random.uniform(4.0, 5.0), 1) # Higher base rating for luxury
    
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

print(f"Generating {NUM_ROWS} realistic fashion rows...")
rows = [generate_row() for _ in range(NUM_ROWS)]
df = pd.DataFrame(rows)

# Save
df.to_csv(FILE_NAME, index=False)
print(f"Successfully saved to {FILE_NAME}")
