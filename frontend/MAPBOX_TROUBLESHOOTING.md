# 🔧 Mapbox Troubleshooting Guide

## Common Issues and Solutions

### 1. "Invalid type: 'container' must be a String or HTMLElement" Error

**Problem**: This error occurs when Mapbox tries to initialize before the DOM element is ready.

**Solution**: ✅ **Fixed in the latest code**
- Added proper container readiness checks
- Added error boundaries to handle initialization errors gracefully
- Added loading states to prevent premature initialization

**What was changed**:
- `MapboxMap.jsx` now checks if `mapContainer.current` exists before initialization
- Added `MapErrorBoundary` component to catch and display errors gracefully
- Added proper cleanup in useEffect

### 2. Map Not Loading

**Possible Causes**:
- Missing or invalid Mapbox access token
- Network connectivity issues
- Browser compatibility issues

**Solutions**:
1. **Check Access Token**:
   ```env
   # Make sure your .env file has a valid token
   VITE_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNsxxxxxxxxxxxxx
   ```

2. **Verify Token Format**:
   - Token should start with `pk.`
   - Token should be from [Mapbox Account](https://account.mapbox.com/access-tokens/)

3. **Check Browser Console**:
   - Open Developer Tools (F12)
   - Look for error messages in Console tab
   - Check Network tab for failed requests

### 3. "Access token not configured" Message

**Solution**:
1. Get your access token from [Mapbox Account](https://account.mapbox.com/access-tokens/)
2. Add it to your `.env` file:
   ```env
   VITE_MAPBOX_ACCESS_TOKEN=your-actual-token-here
   ```
3. Restart your development server:
   ```bash
   npm run dev
   ```

### 4. Map Shows But No Markers

**Possible Causes**:
- Invalid marker coordinates
- Markers outside visible area
- JavaScript errors in marker creation

**Solutions**:
1. **Check Marker Data**:
   ```javascript
   // Ensure markers have valid lat/lng
   const markers = [
     {
       lat: 28.6139,  // Valid latitude
       lng: 77.2090,  // Valid longitude
       title: 'Test Marker'
     }
   ]
   ```

2. **Check Console for Errors**:
   - Look for JavaScript errors related to marker creation

### 5. Location Services Not Working

**Possible Causes**:
- Geolocation permission denied
- HTTPS required for geolocation
- Invalid coordinates returned

**Solutions**:
1. **Enable Location Permissions**:
   - Click the location icon in browser address bar
   - Allow location access

2. **Use HTTPS**:
   - Geolocation requires HTTPS in production
   - Development on localhost works with HTTP

3. **Check Browser Support**:
   - Ensure browser supports geolocation API

### 6. Geocoding Not Working

**Possible Causes**:
- Invalid access token
- Rate limiting
- Network issues

**Solutions**:
1. **Check Token Permissions**:
   - Ensure token has geocoding permissions
   - Check usage limits in Mapbox dashboard

2. **Monitor Usage**:
   - Go to [Mapbox Account Dashboard](https://account.mapbox.com/)
   - Check usage under "Statistics"

### 7. Performance Issues

**Possible Causes**:
- Too many markers
- Large map tiles
- Slow network

**Solutions**:
1. **Optimize Markers**:
   - Limit number of visible markers
   - Use marker clustering for many markers

2. **Choose Appropriate Map Style**:
   - Use lighter styles for better performance
   - Consider `mapbox://styles/mapbox/light-v11`

## Debugging Steps

### Step 1: Check Browser Console
1. Open Developer Tools (F12)
2. Go to Console tab
3. Look for error messages
4. Note any red error messages

### Step 2: Verify Environment
1. Check `.env` file exists
2. Verify `VITE_MAPBOX_ACCESS_TOKEN` is set
3. Restart development server

### Step 3: Test Basic Functionality
1. Go to MapboxTest component
2. Run system tests
3. Check each component individually

### Step 4: Check Network
1. Open Developer Tools → Network tab
2. Look for failed requests to Mapbox APIs
3. Check if requests are being made

## Error Boundary Features

The app now includes error boundaries that will:
- ✅ Catch map initialization errors
- ✅ Display user-friendly error messages
- ✅ Provide "Try Again" functionality
- ✅ Show setup instructions when needed

## Getting Help

If you're still experiencing issues:

1. **Check the Console**: Look for specific error messages
2. **Verify Setup**: Follow [MAPBOX_SETUP.md](./MAPBOX_SETUP.md)
3. **Test Components**: Use the MapboxTest component to isolate issues
4. **Check Mapbox Status**: Visit [Mapbox Status Page](https://status.mapbox.com/)

## Quick Fixes

### Reset Everything
```bash
# Clear browser cache and restart
# In Chrome: Ctrl+Shift+R (hard refresh)

# Restart development server
npm run dev
```

### Verify Token
```bash
# Test your token with curl
curl "https://api.mapbox.com/geocoding/v5/mapbox.places/test.json?access_token=YOUR_TOKEN"
```

### Check Environment
```bash
# Verify environment variables are loaded
echo $VITE_MAPBOX_ACCESS_TOKEN
```

---

**Still having issues?** The error boundaries will now catch most problems and display helpful messages instead of breaking the entire application.
