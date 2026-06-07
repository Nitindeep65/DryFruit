# Google reCAPTCHA Enterprise Setup Guide

This guide will help you complete the reCAPTCHA Enterprise integration for the ValleyNuts admin login.

## What's Already Implemented

✅ Frontend reCAPTCHA token generation  
✅ Backend verification logic  
✅ Error handling and user feedback  

## What You Need to Do

### Step 1: Get Your API Key

According to the screenshot you provided, you need to make an HTTP POST request to verify tokens. You'll need an **API Key** from Google Cloud Console.

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: **valleynuts**
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **API Key**
5. Copy the generated API key
6. (Recommended) Restrict the API key to only allow **reCAPTCHA Enterprise API**

### Step 2: Add API Key to Environment Variables

Add the following to your `.env.local` file:

```env
# Google reCAPTCHA Enterprise
RECAPTCHA_SECRET_KEY="your-api-key-from-step-1"
RECAPTCHA_PROJECT_ID="valleynuts"
```

Replace `your-api-key-from-step-1` with the actual API key you copied.

### Step 3: Test the Integration

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Navigate to the admin login page: `http://localhost:3000/admin/login`

3. Try logging in with valid credentials:
   - Email: `admin@valleynuts.shop`
   - Password: `admin123`

4. Check the browser console and server logs for reCAPTCHA verification messages

## How It Works

### Frontend Flow

1. User submits the login form
2. `grecaptcha.enterprise.execute()` generates a token with action `'LOGIN'`
3. Token is sent to `/api/admin/login` along with email and password

### Backend Flow

1. Server receives the login request with `recaptchaToken`
2. Makes a POST request to Google's reCAPTCHA API:
   ```
   https://recaptchaenterprise.googleapis.com/v1/projects/valleynuts/assessments?key=API_KEY
   ```
3. Verifies:
   - Token is valid
   - Action matches `'LOGIN'`
   - Risk score is >= 0.5 (adjustable)
4. If verification passes, proceeds with authentication
5. If verification fails, returns a 403 error

## Risk Score Interpretation

The risk score ranges from 0.0 (bot) to 1.0 (human):

- **0.0 - 0.3**: Very likely a bot
- **0.3 - 0.7**: Suspicious activity
- **0.7 - 1.0**: Very likely legitimate

The current threshold is set to **0.5**. You can adjust this in:
```typescript
// app/api/admin/login/route.ts
if (recaptchaResult.score < 0.5) { // Change this value
```

## Monitoring & Analytics

Monitor reCAPTCHA performance in Google Cloud Console:

1. Go to [reCAPTCHA Enterprise Console](https://console.cloud.google.com/security/recaptcha)
2. Select your project
3. View metrics, logs, and blocked requests

## Troubleshooting

### "reCAPTCHA not loaded"
- Check browser console for script loading errors
- Verify the site key in the frontend matches your reCAPTCHA key
- Ensure there are no ad blockers blocking the reCAPTCHA script

### "reCAPTCHA verification failed"
- Verify `RECAPTCHA_SECRET_KEY` is set correctly in `.env.local`
- Check server logs for detailed error messages
- Ensure API key has reCAPTCHA Enterprise API enabled

### "Invalid reCAPTCHA token"
- Token might have expired (valid for ~2 minutes)
- Site key mismatch between frontend and backend
- Check that the action name matches exactly (`'LOGIN'`)

## Security Notes

- ⚠️ **Never commit** `.env.local` to version control
- ✅ API keys should be kept secret
- ✅ Always verify tokens on the server side
- ✅ Use HTTPS in production
- ✅ Monitor for suspicious patterns in reCAPTCHA dashboard

## Production Checklist

Before deploying to production:

- [ ] Add `RECAPTCHA_SECRET_KEY` to production environment variables
- [ ] Verify domain is whitelisted in reCAPTCHA settings
- [ ] Test login flow in production environment
- [ ] Set up monitoring and alerts
- [ ] Review and adjust risk score threshold if needed
- [ ] Enable additional security features (SMS defense, account defender)

## References

- [reCAPTCHA Enterprise Documentation](https://cloud.google.com/recaptcha-enterprise/docs)
- [Create an Assessment (API)](https://cloud.google.com/recaptcha-enterprise/docs/create-assessment)
- [Interpret Assessment Scores](https://cloud.google.com/recaptcha-enterprise/docs/interpret-assessment)
