# 🗺️ Google Maps Integration Setup Guide

This guide will help you set up Google Maps API for your FoodShare application.

## 📋 Prerequisites

- Google Cloud Platform account
- Credit card for billing (Google provides $200 free credits monthly)
- Basic understanding of API keys and environment variables

## 🚀 Step-by-Step Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name: `foodshare-maps` (or your preferred name)
4. Click "Create"

### 2. Enable Required APIs

Navigate to **APIs & Services** → **Library** and enable these APIs:

- ✅ **Maps JavaScript API** - For displaying interactive maps
- ✅ **Geocoding API** - For converting addresses to coordinates
- ✅ **Places API** - For location search and autocomplete (optional)

### 3. Create API Key

1. Go to **APIs & Services** → **Credentials**
2. Click **"+ CREATE CREDENTIALS"** → **"API key"**
3. Copy the generated API key
4. Click **"RESTRICT KEY"** for security

### 4. Configure API Key Restrictions

**Application restrictions:**
- Select **"HTTP referrers (web sites)"**
- Add your domains:
  ```
  http://localhost:*
  https://localhost:*
  https://yourdomain.com/*
  ```

**API restrictions:**
- Select **"Restrict key"**
- Choose the APIs you enabled:
  - Maps JavaScript API
  - Geocoding API
  - Places API (if enabled)

### 5. Set Up Billing

1. Go to **Billing** in the Google Cloud Console
2. Link a payment method
3. **Note:** Google provides $200 free credits monthly, which is usually sufficient for development and small applications

### 6. Configure Your Application

1. **Update your `.env` file:**
   ```env
   # Replace 'your-google-maps-api-key-here' with your actual API key
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

2. **Restart your development server:**
   ```bash
   npm run dev
   ```

## 🔧 Features Enabled

Once configured, your FoodShare app will have:

### 📍 Location Services
- **Current location detection** with GPS
- **Address geocoding** (convert addresses to coordinates)
- **Reverse geocoding** (convert coordinates to addresses)
- **Distance calculations** between locations

### 🗺️ Interactive Maps
- **Add Food page**: Select location visually on map
- **Available Food page**: View food locations on interactive map
- **Real-time location markers** with custom icons
- **Info windows** with food details

### 🎯 Smart Features
- **Nearby food filtering** based on delivery radius
- **Distance-based sorting** of food items
- **Visual location picker** for providers
- **Map/list view toggle** for receivers

## 💰 Cost Estimation

Google Maps pricing (as of 2024):
- **Maps JavaScript API**: $7 per 1,000 loads
- **Geocoding API**: $5 per 1,000 requests
- **Places API**: $17 per 1,000 requests

**Free tier**: $200 credit = ~28,500 map loads or 40,000 geocoding requests monthly

For a small community app, this should be more than sufficient.

## 🔒 Security Best Practices

1. **Restrict your API key** to specific domains
2. **Monitor usage** in Google Cloud Console
3. **Set up billing alerts** to avoid unexpected charges
4. **Never commit API keys** to version control
5. **Use environment variables** for API keys

## 🐛 Troubleshooting

### Map not loading?
- Check if API key is correctly set in `.env`
- Verify Maps JavaScript API is enabled
- Check browser console for errors
- Ensure domain is added to API key restrictions

### Geocoding not working?
- Verify Geocoding API is enabled
- Check API key restrictions
- Monitor quota usage in Google Cloud Console

### "This page can't load Google Maps correctly"?
- Usually indicates billing is not set up
- Enable billing in Google Cloud Console
- Verify API key has proper restrictions

## 📞 Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify API key configuration in Google Cloud Console
3. Review the [Google Maps JavaScript API documentation](https://developers.google.com/maps/documentation/javascript)
4. Check your billing and quota usage

## 🎉 You're All Set!

Once configured, your FoodShare application will have full Google Maps integration with location services, interactive maps, and smart distance-based features!

---

**Need help?** Check the troubleshooting section above or refer to the [Google Maps Platform documentation](https://developers.google.com/maps/documentation).
