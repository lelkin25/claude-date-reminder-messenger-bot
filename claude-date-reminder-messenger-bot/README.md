# 📅 Date Reminder Messenger Bot

A Node.js application that runs daily at midnight to check for birthdays, anniversaries, and special dates, then automatically sends reminders via Facebook Messenger.

## 🌟 Features

- ⏰ Runs automatically at midnight every day via cron job
- 💬 Sends messages to specific Facebook Messenger recipients or groups
- 📊 JSON-based datastore for easy date management
- 🎨 Customizable message templates with placeholders
- 🔄 Supports multiple event types (birthdays, anniversaries, holidays, etc.)

## 📋 Prerequisites

- Node.js (v14 or higher)
- A Facebook Page
- Facebook Developer Account

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Facebook Messenger

#### Create a Facebook App:
1. Go to [Facebook Developers](https://developers.facebook.com/apps/)
2. Click "Create App"
3. Select "Business" as the app type
4. Fill in app details and create the app

#### Add Messenger Product:
1. In your app dashboard, click "Add Product"
2. Find "Messenger" and click "Set Up"

#### Generate Page Access Token:
1. Go to Messenger Settings in your app
2. Under "Access Tokens", select your Facebook Page
3. Click "Generate Token"
4. Copy the Page Access Token (you'll need this!)

#### Get Recipient IDs:
To send messages, you need the recipient's ID:
- **For individual users**: They must message your page first. You can get their ID from the webhook payload or using the Graph API.
- **For groups**: You'll need the thread ID from the Messenger Platform.

> **Note**: Due to Facebook's policies, you can only send messages to users who have interacted with your page, or within 24 hours of their last message (outside of that, you need message tags).

### 3. Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your token
nano .env
```

Add your Facebook Page Access Token:
```
PAGE_ACCESS_TOKEN=your_actual_token_here
TZ=America/Los_Angeles
```

### 4. Add Your Dates

Edit `dates.json` to add your important dates:

```json
{
  "dates": [
    {
      "id": "1",
      "date": "03-15",
      "name": "Mom's Birthday",
      "eventType": "birthday",
      "recipientId": "1234567890",
      "messageTemplate": "🎉 Don't forget - it's {name} today! 🎂"
    }
  ]
}
```

**Field descriptions:**
- `id`: Unique identifier
- `date`: Format as `MM-DD` (e.g., "03-15" for March 15)
- `name`: Name of the occasion
- `eventType`: Category (birthday, anniversary, holiday, etc.)
- `recipientId`: Facebook User ID or Group Thread ID
- `messageTemplate`: Your message (use `{name}` as placeholder)

### 5. Run the Bot

```bash
# Production mode (keeps running)
npm start

# Development mode (auto-restarts on changes)
npm run dev
```

## 🕐 How It Works

1. **Startup**: Bot loads your dates from `dates.json`
2. **Scheduling**: Sets up a cron job to run at midnight (00:00) every day
3. **Daily Check**: At midnight, compares today's date (MM-DD) against all stored dates
4. **Send Reminders**: For any matches, sends a Messenger message using the custom template

## 📝 Date Format Examples

```json
{
  "date": "01-01",  // January 1st
  "date": "12-25",  // December 25th
  "date": "07-04",  // July 4th
}
```

## 🎨 Message Template Variables

- `{name}`: Replaced with the occasion name

Example:
```
"messageTemplate": "🎉 Today is {name}! 🎂"
```

Becomes:
```
"🎉 Today is Mom's Birthday! 🎂"
```

## 🔧 Customization

### Change Cron Schedule

Edit `index.js` and modify the cron pattern:

```javascript
// Current: Midnight every day
cron.schedule('0 0 * * *', () => { ... });

// Examples:
cron.schedule('0 9 * * *', () => { ... });  // 9 AM daily
cron.schedule('0 0 * * 1', () => { ... });  // Midnight every Monday
cron.schedule('*/30 * * * *', () => { ... }); // Every 30 minutes
```

Cron format: `minute hour day month dayOfWeek`

### Test Without Waiting

The bot runs an initial check on startup. To test:
1. Temporarily change a date in `dates.json` to today
2. Run `npm start`
3. Check console output and Messenger

## 🐛 Troubleshooting

### "PAGE_ACCESS_TOKEN not found"
- Make sure `.env` file exists
- Verify the token is correctly copied (no spaces)

### "Error sending message"
- Check if recipient has messaged your page first
- Verify recipient ID is correct
- Ensure page token has proper permissions

### "No dates matched today"
- Verify date format is `MM-DD` (with leading zeros)
- Check system timezone matches your expected timezone
- Set `TZ` environment variable in `.env` if needed

## 📦 Deployment

### Deploy to a Server

For production, use PM2 to keep the bot running:

```bash
# Install PM2 globally
npm install -g pm2

# Start the bot
pm2 start index.js --name date-reminder-bot

# Save process list
pm2 save

# Set PM2 to start on server reboot
pm2 startup
```

### Deploy to Heroku

1. Create a `Procfile`:
```
worker: node index.js
```

2. Deploy:
```bash
heroku create your-app-name
heroku config:set PAGE_ACCESS_TOKEN=your_token
git push heroku main
heroku ps:scale worker=1
```

## 🔒 Security Notes

- Never commit `.env` file to Git
- Keep your `PAGE_ACCESS_TOKEN` secret
- Regularly rotate access tokens
- Use environment variables for all secrets

## 📚 Technologies Used

- **Node.js**: Runtime environment
- **node-cron**: Job scheduling
- **axios**: HTTP requests to Messenger API
- **dotenv**: Environment variable management

## 🤝 Contributing

Feel free to fork and customize for your needs!

## 📄 License

MIT

---

Made with ❤️ for never forgetting important dates!
