require('dotenv').config();
const cron = require('node-cron');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

// Configuration
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const MESSENGER_API_URL = 'https://graph.facebook.com/v18.0/me/messages';
const DATES_FILE = path.join(__dirname, 'dates.json');

/**
 * Load dates from the JSON datastore
 */
async function loadDates() {
  try {
    const data = await fs.readFile(DATES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading dates:', error.message);
    return { dates: [] };
  }
}

/**
 * Get today's date in MM-DD format
 */
function getTodayFormatted() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${month}-${day}`;
}

/**
 * Send a message via Facebook Messenger
 */
async function sendMessengerMessage(recipientId, messageText) {
  if (!PAGE_ACCESS_TOKEN) {
    console.error('❌ PAGE_ACCESS_TOKEN not set in environment variables');
    return false;
  }

  try {
    const response = await axios.post(
      MESSENGER_API_URL,
      {
        recipient: { id: recipientId },
        message: { text: messageText },
      },
      {
        params: { access_token: PAGE_ACCESS_TOKEN },
      }
    );

    console.log(`✅ Message sent successfully to ${recipientId}`);
    return true;
  } catch (error) {
    console.error(`❌ Error sending message to ${recipientId}:`, error.response?.data || error.message);
    return false;
  }
}

/**
 * Process a date entry and send reminder if it matches today
 */
async function processDateEntry(entry, today) {
  if (entry.date === today) {
    console.log(`📅 Match found: ${entry.name} (${entry.eventType})`);
    
    // Replace {name} placeholder in message template
    const message = entry.messageTemplate.replace(/{name}/g, entry.name);
    
    // Send the message
    await sendMessengerMessage(entry.recipientId, message);
    
    return true;
  }
  return false;
}

/**
 * Main function: Check dates and send reminders
 */
async function checkDatesAndSendReminders() {
  console.log('\n🕐 Running daily check...');
  console.log(`📆 Today's date: ${getTodayFormatted()}`);

  const { dates } = await loadDates();
  const today = getTodayFormatted();
  
  if (dates.length === 0) {
    console.log('⚠️  No dates found in datastore');
    return;
  }

  console.log(`🔍 Checking ${dates.length} date entries...`);
  
  let matchCount = 0;
  for (const entry of dates) {
    const matched = await processDateEntry(entry, today);
    if (matched) matchCount++;
  }

  if (matchCount === 0) {
    console.log('✨ No dates matched today');
  } else {
    console.log(`🎉 Processed ${matchCount} reminder(s)`);
  }
}

/**
 * Schedule the cron job to run at midnight every day
 * Cron format: "0 0 * * *" = At 00:00 (midnight) every day
 */
function scheduleDailyCheck() {
  console.log('⏰ Scheduling daily check for midnight (00:00)...');
  
  // Run at midnight every day
  cron.schedule('0 0 * * *', () => {
    checkDatesAndSendReminders();
  });

  console.log('✅ Cron job scheduled successfully!');
  console.log('💡 The bot will check for dates at midnight every day');
}

/**
 * Initialize the application
 */
async function init() {
  console.log('🚀 Date Reminder Messenger Bot Starting...\n');

  // Verify environment variables
  if (!PAGE_ACCESS_TOKEN) {
    console.error('❌ ERROR: PAGE_ACCESS_TOKEN not found in environment variables');
    console.error('📝 Please create a .env file with your Facebook Page Access Token');
    console.error('   Copy .env.example to .env and add your token\n');
    process.exit(1);
  }

  // Verify dates file exists
  try {
    await fs.access(DATES_FILE);
    console.log('✅ Dates datastore loaded');
  } catch (error) {
    console.error('❌ ERROR: dates.json file not found');
    process.exit(1);
  }

  // Schedule the daily cron job
  scheduleDailyCheck();

  // Optional: Run a check immediately on startup for testing
  console.log('\n🧪 Running initial check for testing purposes...');
  await checkDatesAndSendReminders();

  console.log('\n✨ Bot is now running. Press Ctrl+C to stop.\n');
}

// Start the application
init().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
