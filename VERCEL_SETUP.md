# Vercel Deployment Setup for Seller Portal

## Environment Variables

To deploy the seller-portal to Vercel, you need to set the following environment variable:

### Required Environment Variable

**`VITE_API_URL`** - The backend API URL

- **Production**: `http://13.218.173.57:3001` (or your production backend URL)
- **Local Development**: `http://localhost:3001`

### How to Set in Vercel

1. Go to your Vercel project dashboard: https://vercel.com/dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add a new variable:
   - **Name**: `VITE_API_URL`
   - **Value**: `http://13.218.173.57:3001`
   - **Environment**: Select all (Production, Preview, Development)
4. Click **Save**
5. Redeploy your application for changes to take effect

### CORS Configuration

The backend at `http://13.218.173.57:3001` is already configured to allow requests from:
- `https://automarket-seller.vercel.app` (production)
- All Vercel preview deployments (`*.vercel.app`)

If you need to add additional origins, update the `defaultAllowedOrigins` array in `AutoMarket-ccitg-Backend/index.js` or set the `FRONTEND_URL` environment variable on the backend server.

### Testing

After deployment, verify the connection:
1. Open https://automarket-seller.vercel.app
2. Try logging in with test credentials
3. Check browser console for any CORS errors
4. Check backend logs to see CORS decisions
