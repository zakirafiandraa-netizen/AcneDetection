from ml_service import predict_raw
from PIL import Image

CLASS_NAMES = ["Blackheads", "Cyst", "Papules", "Pustules", "Whiteheads"]

# Metadata per class: maps model class → (acne_type_label, severity, recommendations)
CLASS_META = {
    "Blackheads": {
        "acneType": "Comedonal Acne",
        "severity": "Mild",
        "recommendations": [
            "Use salicylic acid cleanser (2%) twice daily",
            "Apply benzoyl peroxide gel (2.5-5%) to affected areas",
            "Use non-comedogenic moisturizer",
            "Consider retinoid cream (prescription)",
            "Avoid picking or squeezing comedones",
        ],
    },
    "Whiteheads": {
        "acneType": "Comedonal Acne",
        "severity": "Mild",
        "recommendations": [
            "Use salicylic acid cleanser (2%) twice daily",
            "Apply benzoyl peroxide gel (2.5-5%) to affected areas",
            "Use non-comedogenic moisturizer",
            "Consider retinoid cream (prescription)",
            "Avoid picking or squeezing comedones",
        ],
    },
    "Papules": {
        "acneType": "Inflammatory Acne",
        "severity": "Moderate",
        "recommendations": [
            "Use benzoyl peroxide wash (5-10%)",
            "Apply topical antibiotic (clindamycin or erythromycin)",
            "Consider oral antibiotics (consult dermatologist)",
            "Use oil-free, non-comedogenic products",
            "Apply ice to reduce inflammation",
            "Avoid touching or picking lesions",
        ],
    },
    "Pustules": {
        "acneType": "Inflammatory Acne",
        "severity": "Moderate",
        "recommendations": [
            "Use benzoyl peroxide wash (5-10%)",
            "Apply topical antibiotic (clindamycin or erythromycin)",
            "Consider oral antibiotics (consult dermatologist)",
            "Use oil-free, non-comedogenic products",
            "Apply ice to reduce inflammation",
            "Avoid touching or picking lesions",
        ],
    },
    "Cyst": {
        "acneType": "Cystic Acne",
        "severity": "Severe",
        "recommendations": [
            "Consult dermatologist immediately",
            "Consider isotretinoin (Accutane) - prescription only",
            "Use gentle, fragrance-free cleanser",
            "Apply warm compress to reduce pain",
            "Avoid harsh scrubbing or exfoliation",
            "Consider cortisone injections for large cysts",
        ],
    },
}

def predict_acne(image: Image.Image):
    class_idx, confidence = predict_raw(image)
    class_name = CLASS_NAMES[class_idx]
    meta = CLASS_META[class_name]

    return {
        "prediction": class_name,
        "confidence": float(confidence),
        "acneType": meta["acneType"],
        "severity": meta["severity"],
        "recommendations": meta["recommendations"],
    }