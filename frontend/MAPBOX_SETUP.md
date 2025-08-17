# 🗺️ Mapbox Integration Setup Guide

This guide will help you set up Mapbox for your FoodShare application.

## 📋 Prerequisites

- Mapbox account (free tier available)
- Basic understanding of API tokens and environment variables

## 🚀 Step-by-Step Setup

### 1. Create a Mapbox Account

1. Go to [Mapbox](https://www.mapbox.com/)
2. Click **"Sign up"** and create a free account
3. Verify your email address

### 2. Get Your Access Token

1. After logging in, go to [Account → Access Tokens](https://account.mapbox.com/access-tokens/)
2. You'll see a **Default public token** already created
3. Copy this token (starts with `pk.`)
4. **Optional**: Create a new token with a custom name for your project

### 3. Configure Your Application

1. **Update your `.env` file:**
   ```env
   # Replace 'your-mapbox-access-token-here' with your actual token
   VITE_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNsxxxxxxxxxxxxx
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
- **Place search** functionality

### 🗺️ Interactive Maps
- **Add Food page**: Select location visually on map
- **Available Food page**: View food locations on interactive map
- **Real-time location markers** with custom colors
- **Popup windows** with food details
- **Smooth map interactions** with pan and zoom

### 🎯 Smart Features
- **Nearby food filtering** based on delivery radius
- **Distance-based sorting** of food items
- **Visual location picker** for providers
- **Map/list view toggle** for receivers
- **Custom markers** for different food types

## 💰 Cost Information

Mapbox pricing (as of 2024):
- **Free tier**: 50,000 map loads per month
- **Geocoding**: 100,000 requests per month (free)
- **Additional usage**: Pay-as-you-go pricing

**For most small to medium applications, the free tier is sufficient.**

## 🔒 Security Best Practices

1. **Use public tokens** for client-side applications (tokens starting with `pk.`)
2. **Set URL restrictions** in Mapbox Studio for production
3. **Monitor usage** in your Mapbox account dashboard
4. **Never commit tokens** to version control
5. **Use environment variables** for tokens

### Setting URL Restrictions (Production)

1. Go to [Account → Access Tokens](https://account.mapbox.com/access-tokens/)
2. Click on your token
3. Add your production domains under **URL restrictions**:
   ```
   https://yourdomain.com/*
   https://www.yourdomain.com/*
   ```

## 🎨 Map Styles

Mapbox offers various map styles:
- `mapbox://styles/mapbox/streets-v12` (default)
- `mapbox://styles/mapbox/outdoors-v12`
- `mapbox://styles/mapbox/light-v11`
- `mapbox://styles/mapbox/dark-v11`
- `mapbox://styles/mapbox/satellite-v9`

To change the style, modify the `style` property in `MapboxMap.jsx`.

## 🐛 Troubleshooting

### Map not loading?
- Check if access token is correctly set in `.env`
- Verify the token starts with `pk.`
- Check browser console for errors
- Ensure you've restarted the development server

### "Not Authorized" error?
- Verify your access token is valid
- Check if URL restrictions are blocking localhost
- Make sure you're using a public token (starts with `pk.`)

### Geocoding not working?
- Check your account's geocoding quota
- Verify the access token has geocoding permissions
- Monitor usage in Mapbox account dashboard

### Slow map loading?
- Check your internet connection
- Consider using a different map style
- Monitor your account's usage limits

## 📊 Monitoring Usage

1. Go to [Mapbox Account Dashboard](https://account.mapbox.com/)
2. Check **Usage** section for:
   - Map loads
   - Geocoding requests
   - API calls
3. Set up **billing alerts** if needed

## 🆚 Mapbox vs Google Maps

**Advantages of Mapbox:**
- ✅ More generous free tier (50k vs 28k map loads)
- ✅ Better customization options
- ✅ Modern, clean interface
- ✅ Excellent performance
- ✅ No credit card required for free tier

**Google Maps advantages:**
- ✅ More comprehensive place data
- ✅ Street View integration
- ✅ Wider ecosystem integration

## 🎉 You're All Set!

Once configured, your FoodShare application will have full Mapbox integration with:
- Interactive maps with smooth performance
- Location services and geocoding
- Custom markers and popups
- Distance-based features
- Modern, responsive design

## 🔗 Useful Links

- [Mapbox Documentation](https://docs.mapbox.com/)
- [Mapbox GL JS API](https://docs.mapbox.com/mapbox-gl-js/api/)
- [Mapbox Geocoding API](https://docs.mapbox.com/api/search/geocoding/)
- [Mapbox Account Dashboard](https://account.mapbox.com/)

---

**Need help?** Check the troubleshooting section above or refer to the [Mapbox documentation](https://docs.mapbox.com/).
