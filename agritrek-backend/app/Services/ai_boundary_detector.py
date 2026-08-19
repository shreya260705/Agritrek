import sys
import cv2
import numpy as np
import json
import math

def calculate_offset(lat, lng, x, y, img_width, img_height, scale=0.000018):
    # Convert pixel offset from center to coordinate offset
    # Increased scale to approx 1.8 meters per pixel to yield a ~15 acre area
    cx, cy = img_width / 2, img_height / 2
    dx = (x - cx) * scale
    dy = (cy - y) * scale # Negative because image Y goes down
    
    # Approx adjustment for longitude at given latitude
    lng_scale = math.cos(math.radians(lat))
    if lng_scale == 0: lng_scale = 1
    
    return lat + dy, lng + (dx / lng_scale)

def process_image(image_path, center_lat, center_lng):
    try:
        # Load image
        img = cv2.imread(image_path)
        if img is None:
            return {"success": False, "error": "Could not read image file."}
        
        height, width = img.shape[:2]
        
        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Apply Gaussian blur
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Edge detection using Canny
        edges = cv2.Canny(blurred, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if not contours:
            return {"success": False, "error": "No boundaries detected."}
        
        # Find largest contour
        largest_contour = max(contours, key=cv2.contourArea)
        
        # Approximate the polygon
        epsilon = 0.02 * cv2.arcLength(largest_contour, True)
        approx = cv2.approxPolyDP(largest_contour, epsilon, True)
        
        # Check if polygon is valid (min 3 points)
        if len(approx) < 3:
            # Fallback to bounding rect
            x, y, w, h = cv2.boundingRect(largest_contour)
            approx = np.array([[[x, y]], [[x+w, y]], [[x+w, y+h]], [[x, y+h]]])
            
        # Convert pixel points to GPS coordinates
        coordinates = []
        for point in approx:
            px, py = point[0]
            plat, plng = calculate_offset(center_lat, center_lng, px, py, width, height)
            coordinates.append({"lat": plat, "lng": plng})
            
        return {"success": True, "coordinates": coordinates}
        
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print(json.dumps({"success": False, "error": "Invalid arguments. Usage: script.py <image_path> <lat> <lng>"}))
        sys.exit(1)
        
    image_path = sys.argv[1]
    
    try:
        center_lat = float(sys.argv[2])
        center_lng = float(sys.argv[3])
    except ValueError:
        print(json.dumps({"success": False, "error": "Invalid coordinates."}))
        sys.exit(1)
        
    result = process_image(image_path, center_lat, center_lng)
    print(json.dumps(result))
