# CUniq Usage Widget for Scriptable

![Scriptable](https://img.shields.io/badge/Scriptable-iOS-red?logo=apple&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

A beautiful and functional Scriptable widget that displays your **CUniq (China Unicom Singapore)** data usage and balance information directly on your iOS home screen.

![CUniq Widget Preview](IMG_20251001_121402.jpeg)

---

## ✨ Features

- 📊 **Real-time Data Tracking** - Display current data usage across multiple regions
- 💰 **Balance Monitoring** - Keep track of your remaining account balance
- 🌍 **Multi-region Support** - Shows data usage for Singapore, China roaming, and shared data plans
- 🎨 **Beautiful UI** - Clean gradient cards with circular progress rings
- 📱 **Multiple Widget Sizes** - Supports Small, Medium, and Large widget layouts
- 🔄 **Auto-refresh** - Updates every 30 minutes
- 🔐 **Secure Authentication** - Automatic token management with secure caching
- 🌓 **Dark Mode Support** - Adapts to your device's appearance settings

---

## 📱 Widget Sizes

### Small Widget
Displays your account balance with an update timestamp, plus all available data plans in a compact vertical layout.

### Medium Widget
Shows your balance card alongside up to 3 data usage cards with circular progress indicators.

### Large Widget
Features a centered balance card on the top row, with data usage cards arranged in up to two rows below (supporting up to 6 data plans).

---

## 🚀 Getting Started

### Prerequisites

1. **Install Scriptable**
   - Download the free [Scriptable app](https://apps.apple.com/us/app/scriptable/id1405459188) from the App Store

2. **CUniq Account**
   - You need an active CUniq (China Unicom Singapore) account
   - Your account username and encrypted password

### Installation

1. **Set Up Scriptable Folder**
   - Open the **Files** app on your iOS device
   - Navigate to **iCloud Drive**
   - Create a folder named `Scriptable` if it doesn't exist

2. **Download the Script**
   - Download `cuniq_usage.js` from this repository
   - Save it to the `Scriptable` folder in iCloud Drive

3. **Get Your Encrypted Credentials**
   
   ![How to Get Credentials](Snipaste_2025-10-01_14-40-28.png)
   
   - Open a web browser on your computer (Chrome, Edge, Firefox, Safari, etc.)
   - Press **F12** (or right-click → **Inspect**) to open Developer Tools
   - Click on the **Network** tab in Developer Tools
   - Visit [https://www.cuniq.sg/en/login](https://www.cuniq.sg/en/login)
   - Log in with your CUniq account credentials
   - Look for a request named `doLogin` or `collect` in the Network tab
   - Click on it and select the **Payload** tab
   - Copy the `username` and `password` values shown in the payload
     - ⚠️ **Important**: Use the **encrypted password** from the payload, NOT your actual password
     - The username will be your email with quotes like `"11@gmail.com"`
     - The password will be a long encrypted string like `"Yz6A9qzT7QMRyqDsu7rbE3..."`

4. **Configure Your Credentials**
   - Open the script in Scriptable app
   - Locate the `LOGIN_CREDENTIALS` section (lines 10-15):
   ```javascript
   const LOGIN_CREDENTIALS = {
     username: "your_email@example.com",  // Replace with your CUniq username
     password: "your_encrypted_password",  // Replace with your encrypted password
     opType: "1",
     pwdEncrypt: "1"
   }
   ```
   - Replace `username` and `password` with the values you copied from the Network payload

5. **Add Widget to Home Screen**
   - Long-press on your home screen to enter edit mode
   - Tap the **"+"** icon in the top-left corner
   - Search for **Scriptable**
   - Choose your desired widget size (Small, Medium, or Large)
   - Tap **Add Widget**

6. **Configure the Widget**
   - Long-press the newly added widget
   - Tap **"Edit Widget"**
   - Set the **Script** to `cuniq_usage`
   - Optionally set **When Interacting** to `Run Script`
   - Tap outside to save

---

## 🎨 Widget Display

The widget displays the following information:

### Balance Card
- 💳 **Remaining Balance** - Your current account balance in SGD
- 🕐 **Update Time** - Last refresh timestamp
- 🔄 **Refresh Icon** - Visual indicator of data freshness

### Data Usage Cards
- 📶 **Region Name** - e.g., "新加坡" (Singapore), "漫游中国" (China Roaming), "7地共享" (7-Region Shared)
- 📊 **Circular Progress Ring** - Visual representation of remaining data percentage
- 📈 **Remaining Data** - Amount of data left (in GB)
- 💯 **Percentage** - Exact percentage of data remaining

---



**Enjoy tracking your CUniq usage right from your home screen! 📱✨**

