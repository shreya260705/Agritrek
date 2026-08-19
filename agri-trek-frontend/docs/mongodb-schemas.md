# Agri-Trek MongoDB Conceptual Schemas

This document outlines the conceptual MongoDB JSON schemas for the Laravel (Jenssegers/MongoDB) backend integration.

## 1. Users / Farmers Collection

```json
{
  "_id": "ObjectId",
  "name": "String",
  "phone": "String (Unique)",
  "email": "String (Optional)",
  "password_hash": "String",
  "role": "Enum ['admin', 'farmer', 'officer']",
  "aadhar_number": "String (Encrypted)",
  "kyc_status": "Enum ['pending', 'verified', 'rejected']",
  "address": {
    "village": "String",
    "district": "String",
    "state": "String",
    "pincode": "String"
  },
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

## 2. Land Records Collection

```json
{
  "_id": "ObjectId",
  "farmer_id": "ObjectId (Ref: Users)",
  "plot_id": "String (Unique ID from Govt Portal)",
  "total_area_acres": "Number",
  "soil_type": "String",
  "irrigation_type": "Enum ['rainfed', 'canal', 'drip', 'borewell']",
  "geo_boundaries": {
    "type": "Polygon",
    "coordinates": [
      [ [lng, lat], [lng, lat], [lng, lat], [lng, lat] ]
    ]
  },
  "center_point": {
    "type": "Point",
    "coordinates": [lng, lat]
  },
  "verification_status": "Enum ['pending', 'verified']",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

## 3. Beneficiary Schemes Collection

```json
{
  "_id": "ObjectId",
  "title": "String",
  "description": "String",
  "funding_agency": "String (e.g., Central Govt, State Govt)",
  "subsidy_amount": "Number",
  "eligibility_criteria": {
    "min_land_acres": "Number",
    "max_land_acres": "Number",
    "target_states": ["String"],
    "target_crops": ["String"]
  },
  "status": "Enum ['active', 'closed', 'upcoming']",
  "start_date": "ISODate",
  "end_date": "ISODate"
}
```

## 4. Scheme Applications Collection

```json
{
  "_id": "ObjectId",
  "scheme_id": "ObjectId (Ref: Schemes)",
  "farmer_id": "ObjectId (Ref: Users)",
  "land_record_ids": ["ObjectId (Ref: LandRecords)"],
  "status": "Enum ['submitted', 'under_review', 'approved', 'disbursed', 'rejected']",
  "remarks": "String",
  "applied_on": "ISODate",
  "updated_at": "ISODate"
}
```

## 5. Drone & AI Analytics Data Collection

```json
{
  "_id": "ObjectId",
  "land_record_id": "ObjectId (Ref: LandRecords)",
  "scan_date": "ISODate",
  "drone_id": "String",
  "crop_type": "String",
  "metrics": {
    "ndvi_score": "Number (0 to 1)",
    "moisture_level_percent": "Number",
    "pest_detection_probability": "Number",
    "disease_identified": "String (or Null)"
  },
  "cluster_id": "ObjectId (Ref: Clusters)",
  "yield_prediction_tons": "Number",
  "heatmap_image_url": "String",
  "created_at": "ISODate"
}
```

## 6. Farm Clusters (K-Means Output)

```json
{
  "_id": "ObjectId",
  "cluster_name": "String",
  "region": "String",
  "primary_crop": "String",
  "average_yield_prediction": "Number",
  "risk_factor": "Enum ['low', 'medium', 'high']",
  "farmer_ids": ["ObjectId (Ref: Users)"],
  "last_calculated": "ISODate"
}
```
