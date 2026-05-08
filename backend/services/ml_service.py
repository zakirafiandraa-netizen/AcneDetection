import os
import tensorflow as tf
import numpy as np
from PIL import Image

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "model.h5")

model = tf.keras.models.load_model(MODEL_PATH)

def preprocess_image(image):
    image = image.resize((224, 224))
    image = np.array(image)
    image = image / 255.0
    image = np.expand_dims(image, axis=0)
    return image

def predict_raw(image: Image.Image) -> tuple[int, float]:
    processed = preprocess_image(image)
    preds = model.predict(processed)
    class_index = np.argmax(preds)
    confidence = preds[0][class_index]

    return class_index, confidence

    